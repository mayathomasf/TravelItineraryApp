-- Driftbook schema. Run this once in Supabase → SQL Editor → New query.
-- Every row belongs to a user (user_id defaults to the signed-in user),
-- and Row Level Security ensures people only ever see their own data.

create extension if not exists "pgcrypto";

-- ───────────────────────── trips ─────────────────────────
create table if not exists public.trips (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title       text not null,
  destination text,
  lat         double precision,
  lng         double precision,
  start_date  date not null,
  end_date    date not null,
  cover_url   text,
  theme       jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  constraint trips_dates check (end_date >= start_date)
);

-- ──────────────── per-day customization ────────────────
create table if not exists public.trip_days (
  trip_id     uuid not null references public.trips (id) on delete cascade,
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  date        date not null,
  title       text,
  destination text,
  emoji       text,
  color       text,
  cover_url   text,
  notes       text,
  primary key (trip_id, date)
);

-- ───────────────────── hotels / stays ─────────────────────
create table if not exists public.stays (
  id             uuid primary key default gen_random_uuid(),
  trip_id        uuid not null references public.trips (id) on delete cascade,
  user_id        uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name           text not null,
  address        text,
  lat            double precision,
  lng            double precision,
  check_in_date  date not null,
  check_in_time  time,
  check_out_date date not null,
  check_out_time time,
  confirmation   text,
  cost           numeric,
  link           text,
  notes          text,
  color          text,
  created_at     timestamptz not null default now(),
  constraint stays_dates check (check_out_date >= check_in_date)
);

-- ─────────── plan entries (flights, places, concerts…) ───────────
create table if not exists public.entries (
  id            uuid primary key default gen_random_uuid(),
  trip_id       uuid not null references public.trips (id) on delete cascade,
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  day           date,                -- null = wishlist / unscheduled
  type          text not null check (type in ('flight','place','food','concert','activity','transport','note')),
  title         text not null,
  start_time    time,
  end_time      time,
  location_name text,
  address       text,
  lat           double precision,
  lng           double precision,
  details       jsonb not null default '{}'::jsonb,  -- type-specific fields
  notes         text,
  cost          numeric,
  link          text,
  sort_order    double precision not null default 0,
  created_at    timestamptz not null default now()
);

-- ───────────── photos, videos, TikTok embeds ─────────────
create table if not exists public.media (
  id           uuid primary key default gen_random_uuid(),
  trip_id      uuid not null references public.trips (id) on delete cascade,
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  entry_id     uuid references public.entries (id) on delete cascade,
  stay_id      uuid references public.stays (id) on delete cascade,
  day          date,
  kind         text not null check (kind in ('photo','video','tiktok','link')),
  url          text not null,
  storage_path text,
  caption      text,
  meta         jsonb not null default '{}'::jsonb,
  created_at   timestamptz not null default now()
);

create index if not exists trips_user_idx   on public.trips (user_id);
create index if not exists entries_trip_idx on public.entries (trip_id);
create index if not exists stays_trip_idx   on public.stays (trip_id);
create index if not exists media_trip_idx   on public.media (trip_id);

-- keep trips.updated_at fresh
create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$ begin new.updated_at = now(); return new; end $$;
drop trigger if exists trips_touch on public.trips;
create trigger trips_touch before update on public.trips
  for each row execute function public.touch_updated_at();

-- ───────────────────── Row Level Security ─────────────────────
alter table public.trips     enable row level security;
alter table public.trip_days enable row level security;
alter table public.stays     enable row level security;
alter table public.entries   enable row level security;
alter table public.media     enable row level security;

drop policy if exists "own trips" on public.trips;
create policy "own trips" on public.trips for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- child tables: must own the row AND the parent trip
do $$
declare t text;
begin
  foreach t in array array['trip_days','stays','entries','media'] loop
    execute format('drop policy if exists "own rows" on public.%I', t);
    execute format($p$
      create policy "own rows" on public.%I for all
        using (user_id = auth.uid())
        with check (
          user_id = auth.uid()
          and exists (select 1 from public.trips tr where tr.id = trip_id and tr.user_id = auth.uid())
        )$p$, t);
  end loop;
end $$;

-- ───────────────────── Storage for uploads ─────────────────────
-- Public-read bucket; files live under <user_id>/<trip_id>/<random>.ext
-- so only the owner can write/delete, and URLs are unguessable.
insert into storage.buckets (id, name, public, file_size_limit)
values ('trip-media', 'trip-media', true, 52428800)  -- 50 MB per file
on conflict (id) do nothing;

drop policy if exists "trip-media read"   on storage.objects;
drop policy if exists "trip-media insert" on storage.objects;
drop policy if exists "trip-media update" on storage.objects;
drop policy if exists "trip-media delete" on storage.objects;

create policy "trip-media read" on storage.objects for select
  using (bucket_id = 'trip-media');
create policy "trip-media insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'trip-media' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "trip-media update" on storage.objects for update to authenticated
  using (bucket_id = 'trip-media' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "trip-media delete" on storage.objects for delete to authenticated
  using (bucket_id = 'trip-media' and (storage.foldername(name))[1] = auth.uid()::text);

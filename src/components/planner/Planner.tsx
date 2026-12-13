"use client";
/* eslint-disable @next/next/no-img-element -- cover photos come from Supabase Storage */

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import { ArrowLeft, Mail, Palette, Plane, Settings2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ENTRY_TYPES, STAY_DEF } from "@/lib/entryTypes";
import { daysUntil, eachDay, fmtRange } from "@/lib/dates";
import { dayColor, hasPin, money, sortEntries } from "@/lib/plan";
import { resolveTheme, themeVars } from "@/lib/themes";
import { toast } from "@/lib/toast";
import type { Entry, Media, Stay, Theme, Trip, TripBundle, TripDay } from "@/lib/types";
import { LazyMap, type MapPoint, type MapRoute } from "@/components/map/LazyMap";
import { Button } from "@/components/ui/controls";
import { TripEditor } from "@/components/trips/TripEditor";
import { PlannerCtx, type EditorState, type PlannerApi } from "./context";
import { AddRow, DaySection } from "./DaySection";
import { EntryCard } from "./Cards";
import { EntryEditor } from "./EntryEditor";
import { StayEditor } from "./StayEditor";
import { DayEditor } from "./DayEditor";
import { ThemePanel } from "./ThemePanel";
import { PasteEmail } from "./PasteEmail";
import { Gallery } from "./Gallery";

type Tab = "plan" | "ideas" | "gallery";

const wideQuery = "(min-width: 1024px)";
function useIsWide() {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(wideQuery);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(wideQuery).matches,
    () => false,
  );
}

const upsert = <T,>(list: T[], item: T, key: (x: T) => string) => {
  const i = list.findIndex((x) => key(x) === key(item));
  return i < 0 ? [...list, item] : list.map((x, j) => (j === i ? item : x));
};

export function Planner({ initial, userId }: { initial: TripBundle; userId: string }) {
  const router = useRouter();
  const [bundle, setBundle] = useState(initial);
  const [theme, setThemeState] = useState<Theme>(() => resolveTheme(initial.trip.theme));
  const [editor, setEditor] = useState<EditorState>(null);
  const [active, setActive] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("plan");
  const [focusDay, setFocusDay] = useState<string | null>(null);
  const isWide = useIsWide();
  const { trip } = bundle;

  // ── theme: preview instantly, save shortly after the last change ──
  const savedTheme = useRef(JSON.stringify(theme));
  useEffect(() => {
    const json = JSON.stringify(theme);
    if (json === savedTheme.current) return;
    const t = setTimeout(async () => {
      const { error } = await createClient().from("trips").update({ theme }).eq("id", trip.id);
      if (error) toast(`Couldn't save the theme: ${error.message}`, "error");
      else savedTheme.current = json;
    }, 700);
    return () => clearTimeout(t);
  }, [theme, trip.id]);

  // ── derived data ──
  const days = useMemo(() => eachDay(trip.start_date, trip.end_date), [trip.start_date, trip.end_date]);
  const daySet = useMemo(() => new Set(days), [days]);
  const dayMetaMap = useMemo(() => new Map(bundle.days.map((d) => [d.date, d])), [bundle.days]);

  const { byDay, ideas } = useMemo(() => {
    const byDay = new Map<string, Entry[]>(days.map((d) => [d, []]));
    const ideas: Entry[] = [];
    for (const e of bundle.entries) (e.day && daySet.has(e.day) ? byDay.get(e.day)! : ideas).push(e);
    for (const [d, list] of byDay) byDay.set(d, sortEntries(list));
    return { byDay, ideas: sortEntries(ideas) };
  }, [bundle.entries, days, daySet]);

  const mediaIndex = useMemo(() => {
    const m = new Map<string, Media[]>();
    for (const x of bundle.media) {
      const k = x.entry_id ? `entry:${x.entry_id}` : x.stay_id ? `stay:${x.stay_id}` : null;
      if (k) m.set(k, [...(m.get(k) ?? []), x]);
    }
    return m;
  }, [bundle.media]);

  const dayColorOf = useCallback(
    (date: string | null) => (date && daySet.has(date) ? dayColor(dayMetaMap.get(date), days.indexOf(date)) : theme.accent),
    [daySet, dayMetaMap, days, theme.accent],
  );

  const { points, routes } = useMemo(() => {
    const points: MapPoint[] = [];
    const routes: MapRoute[] = [];
    if (tab === "ideas") {
      for (const e of ideas.filter(hasPin)) {
        points.push({ id: e.id, lat: e.lat!, lng: e.lng!, label: ENTRY_TYPES[e.type].emoji, color: ENTRY_TYPES[e.type].color, kind: "entry", title: e.title, subtitle: e.location_name ?? undefined });
      }
      return { points, routes };
    }
    for (const d of focusDay ? [focusDay] : days) {
      const list = (byDay.get(d) ?? []).filter(hasPin);
      const color = dayColorOf(d);
      list.forEach((e, i) =>
        points.push({ id: e.id, lat: e.lat!, lng: e.lng!, label: String(i + 1), color, kind: "entry", title: e.title, subtitle: e.location_name ?? undefined }),
      );
      if (theme.showRoutes && list.length > 1) routes.push({ id: d, color, coords: list.map((e) => [e.lat!, e.lng!]) });
    }
    for (const s of bundle.stays.filter(hasPin)) {
      if (focusDay && !(s.check_in_date <= focusDay && focusDay <= s.check_out_date)) continue;
      points.push({ id: s.id, lat: s.lat!, lng: s.lng!, label: STAY_DEF.emoji, color: s.color ?? STAY_DEF.color, kind: "stay", title: s.name, subtitle: s.address ?? undefined });
    }
    return { points, routes };
  }, [tab, ideas, focusDay, days, byDay, dayColorOf, theme.showRoutes, bundle.stays]);

  const budget = useMemo(
    () => [...bundle.entries, ...bundle.stays].reduce((sum, x) => sum + (x.cost ?? 0), 0),
    [bundle.entries, bundle.stays],
  );

  // ── actions ──
  const select = useCallback((id: string | null, opts?: { scroll?: boolean }) => {
    setActive(id);
    if (id && opts?.scroll) document.getElementById(`card-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, []);

  const api: PlannerApi = {
    bundle,
    theme,
    userId,
    days,
    dayMeta: (d) => dayMetaMap.get(d),
    dayColorOf,
    mediaFor: (kind, id) => mediaIndex.get(`${kind}:${id}`) ?? [],
    active,
    select,
    open: setEditor,
    upsertEntry: (e: Entry) => setBundle((b) => ({ ...b, entries: upsert(b.entries, e, (x) => x.id) })),
    removeEntry: (id) => setBundle((b) => ({ ...b, entries: b.entries.filter((x) => x.id !== id) })),
    upsertStay: (s: Stay) => setBundle((b) => ({ ...b, stays: upsert(b.stays, s, (x) => x.id) })),
    removeStay: (id) => setBundle((b) => ({ ...b, stays: b.stays.filter((x) => x.id !== id) })),
    upsertDay: (d: TripDay) => setBundle((b) => ({ ...b, days: upsert(b.days, d, (x) => x.date) })),
    setTrip: (t: Trip) => setBundle((b) => ({ ...b, trip: t })),
    setTheme: (patch) => setThemeState((t) => ({ ...t, ...patch })),
    applyMedia: ({ added, removed }) =>
      setBundle((b) => ({ ...b, media: [...b.media.filter((m) => !removed.includes(m.id)), ...added] })),
  };

  // ── theme → CSS variables ──
  const vars = themeVars(theme) as CSSProperties & Record<string, string>;
  if (theme.background === "cover" && trip.cover_url) {
    vars["--page"] = `linear-gradient(rgba(247,241,232,0.86), rgba(247,241,232,0.94)), url("${trip.cover_url}") center/cover`;
  }

  const showMap = theme.showMap && tab !== "gallery";
  const split = showMap && theme.layout === "split" && isWide;
  const countdown = (() => {
    const until = daysUntil(trip.start_date);
    const left = daysUntil(trip.end_date);
    if (until > 1) return `${until} days to go`;
    if (until === 1) return "Tomorrow!";
    if (until === 0) return "Starts today ✨";
    if (left >= 0) return `Day ${1 - until} of ${days.length}`;
    return "Memories";
  })();
  const planCount = bundle.entries.length;

  const map = (
    <LazyMap
      points={points}
      routes={routes}
      activeId={active}
      onSelect={(id) => select(id, { scroll: true })}
      mapStyle={theme.mapStyle}
      center={trip.lat != null && trip.lng != null ? [trip.lat, trip.lng] : null}
    />
  );

  const list =
    tab === "ideas" ? (
      <div className="space-y-4">
        <p className="text-sm text-(--muted)">
          Your wishlist: places, restaurants and TikTok finds you might fit in. Give one a day when you decide.
        </p>
        <div className="space-y-2.5">
          {ideas.map((e) => (
            <EntryCard key={e.id} entry={e} />
          ))}
        </div>
        <AddRow day={null} />
      </div>
    ) : (
      <div>
        <nav className="no-scrollbar sticky top-14 z-20 -mx-1 mb-6 flex gap-1.5 overflow-x-auto px-1 py-2" aria-label="Days">
          <DayChip label="All days" active={!focusDay} onClick={() => setFocusDay(null)} />
          {days.map((d, i) => (
            <DayChip
              key={d}
              label={`Day ${i + 1}`}
              color={dayColorOf(d)}
              emoji={dayMetaMap.get(d)?.emoji ?? undefined}
              active={focusDay === d}
              onClick={() => {
                setFocusDay(d);
                document.getElementById(`day-${d}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
            />
          ))}
        </nav>
        {planCount === 0 && bundle.stays.length === 0 && (
          <div className="mb-8 rounded-(--radius) border-2 border-dashed border-(--line-strong)/30 p-6 text-center">
            <div className="font-display text-2xl">Let&apos;s fill this in</div>
            <p className="mx-auto mt-1 max-w-md text-sm text-(--muted)">
              Add your flight and hotel first, or paste a confirmation email and we&apos;ll pre-fill it for you.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <Button onClick={() => setEditor({ kind: "entry", initial: { type: "flight", day: days[0] } })}>
                <Plane size={14} /> Add a flight
              </Button>
              <Button variant="soft" onClick={() => setEditor({ kind: "stay", initial: {} })}>
                🛏️ Add a hotel
              </Button>
              <Button variant="soft" onClick={() => setEditor({ kind: "email" })}>
                <Mail size={14} /> Paste an email
              </Button>
            </div>
          </div>
        )}
        <div className="space-y-12">
          {days.map((d, i) => (
            <DaySection key={d} date={d} index={i} entries={byDay.get(d) ?? []} />
          ))}
        </div>
      </div>
    );

  return (
    <PlannerCtx value={api}>
      <div className="themed min-h-screen" style={vars}>
        {/* ── top bar ── */}
        <header className="sticky top-0 z-30 border-b border-(--line) bg-(--solid)/75 backdrop-blur-lg">
          <div className="mx-auto flex h-14 max-w-[1400px] items-center gap-2 px-4 sm:px-6">
            <Link href="/trips" className="flex items-center gap-1.5 rounded-full px-2 py-1 text-sm font-medium text-(--muted) hover:bg-(--ink)/5 hover:text-(--ink)">
              <ArrowLeft size={16} /> <span className="hidden sm:inline">Trips</span>
            </Link>
            <div className="mx-1 hidden truncate font-display text-lg md:block">{trip.title}</div>
            <div className="mx-auto flex gap-1 rounded-full bg-(--ink)/[0.05] p-1">
              {(
                [
                  ["plan", "Itinerary"],
                  ["ideas", `Ideas${ideas.length ? ` · ${ideas.length}` : ""}`],
                  ["gallery", `Gallery${bundle.media.length ? ` · ${bundle.media.length}` : ""}`],
                ] as [Tab, string][]
              ).map(([k, label]) => (
                <button
                  key={k}
                  onClick={() => {
                    setTab(k);
                    setActive(null);
                  }}
                  aria-pressed={tab === k}
                  className={clsx(
                    "rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap transition sm:text-sm",
                    tab === k ? "bg-(--solid) shadow-sm" : "text-(--muted) hover:text-(--ink)",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
            <IconBtn label="Add from email" onClick={() => setEditor({ kind: "email" })}>
              <Mail size={17} />
            </IconBtn>
            <IconBtn label="Customize" onClick={() => setEditor(editor?.kind === "theme" ? null : { kind: "theme" })} active={editor?.kind === "theme"}>
              <Palette size={17} />
            </IconBtn>
            <IconBtn label="Trip settings" onClick={() => setEditor({ kind: "trip" })}>
              <Settings2 size={17} />
            </IconBtn>
          </div>
        </header>

        {/* ── cover ── */}
        <section
          className={clsx(
            "relative overflow-hidden",
            theme.coverHeight === "tall" ? "h-[340px] sm:h-[400px]" : "h-[210px] sm:h-[230px]",
          )}
          style={trip.cover_url ? undefined : { background: `linear-gradient(135deg, ${theme.accent}, ${theme.accent}88 55%, transparent)` }}
        >
          {trip.cover_url && <img src={trip.cover_url} alt="" className="absolute inset-0 h-full w-full object-cover" />}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/15 to-transparent" />
          <div className="relative mx-auto flex h-full max-w-[1400px] flex-col justify-end px-4 pb-7 text-white sm:px-6">
            <div className="mb-1 text-4xl drop-shadow">{theme.emoji}</div>
            <h1 className={clsx("font-display leading-[1.05] drop-shadow-sm", theme.coverHeight === "tall" ? "text-4xl sm:text-6xl" : "text-3xl sm:text-5xl")}>
              {trip.title}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm font-medium">
              {trip.destination && <span>📍 {trip.destination}</span>}
              <span>{fmtRange(trip.start_date, trip.end_date)}</span>
              <span className="rounded-full bg-white/20 px-2.5 py-0.5 backdrop-blur">{countdown}</span>
              <span className="opacity-85">
                {days.length} days · {planCount} plan{planCount === 1 ? "" : "s"} · {bundle.stays.length} stay{bundle.stays.length === 1 ? "" : "s"}
                {budget > 0 && ` · 💸 ${money(budget)}`}
              </span>
            </div>
          </div>
        </section>

        {/* ── body ── */}
        <main className="mx-auto max-w-[1400px] px-4 pt-6 pb-28 sm:px-6">
          {tab === "gallery" ? (
            <Gallery />
          ) : split ? (
            <div className="grid grid-cols-[minmax(0,1fr)_minmax(380px,44%)] gap-8">
              <div>{list}</div>
              <div>
                <div className="sticky top-20 h-[calc(100vh-6rem)]">{map}</div>
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-3xl">
              {showMap && <div className={clsx("mb-6", theme.layout === "stacked" ? "h-[380px]" : "h-72")}>{map}</div>}
              {list}
            </div>
          )}
        </main>

        {/* ── editors ── */}
        {editor?.kind === "entry" && <EntryEditor key={editor.entry?.id ?? "new"} entry={editor.entry} initial={editor.initial} onClose={() => setEditor(null)} />}
        {editor?.kind === "stay" && <StayEditor key={editor.stay?.id ?? "new"} stay={editor.stay} initial={editor.initial} onClose={() => setEditor(null)} />}
        {editor?.kind === "day" && <DayEditor date={editor.date} onClose={() => setEditor(null)} />}
        {editor?.kind === "email" && <PasteEmail onClose={() => setEditor(null)} />}
        {editor?.kind === "theme" && <ThemePanel onClose={() => setEditor(null)} />}
        {editor?.kind === "trip" && (
          <TripEditor
            trip={{ ...trip, theme }}
            userId={userId}
            onClose={() => setEditor(null)}
            onSaved={(t) => {
              api.setTrip(t);
              const next = resolveTheme(t.theme);
              savedTheme.current = JSON.stringify(next);
              setThemeState(next);
              setEditor(null);
              toast("Trip updated", "success");
            }}
            onDeleted={() => {
              toast("Trip deleted");
              router.push("/trips");
              router.refresh();
            }}
          />
        )}
      </div>
    </PlannerCtx>
  );
}

function IconBtn({ label, onClick, children, active }: { label: string; onClick: () => void; children: React.ReactNode; active?: boolean }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      className={clsx("grid h-9 w-9 shrink-0 place-items-center rounded-full transition", active ? "bg-(--accent) text-white" : "text-(--muted) hover:bg-(--ink)/5 hover:text-(--ink)")}
    >
      {children}
    </button>
  );
}

function DayChip({ label, color, emoji, active, onClick }: { label: string; color?: string; emoji?: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={clsx(
        "flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium backdrop-blur transition",
        active ? "border-transparent bg-(--ink) text-(--solid)" : "border-(--line) bg-(--solid)/70 hover:bg-(--solid)",
      )}
    >
      {emoji ? <span>{emoji}</span> : color && <span className="h-2 w-2 rounded-full" style={{ background: color }} />}
      {label}
    </button>
  );
}

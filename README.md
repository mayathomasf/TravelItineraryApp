# Driftbook

A visual, map-first travel planner. Lay out each day's flights, hotels, restaurants, concerts, activities and notes. Every place gets a pin on the map, and you can attach photos, videos and TikToks. Each trip can have its own look: colours, fonts, card style, map style and stickers.

Built with Next.js 16 (Cache Components), Supabase (auth, Postgres, storage), Leaflet and Tailwind CSS 4.

## Setup

1. **Create a Supabase project** at [supabase.com](https://supabase.com).
2. **Create the database:** open **SQL Editor → New query**, paste [supabase/schema.sql](supabase/schema.sql) and run it. This creates the tables, the Row Level Security policies and the `trip-media` storage bucket. Running it again is safe.
3. **Add your keys:** create `.env.local` in the project root with the values from **Project Settings → API**:

   ```bash
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...   # or NEXT_PUBLIC_SUPABASE_ANON_KEY
   ```

4. **Set the redirect URLs:** in **Authentication → URL Configuration**, set the Site URL and add `http://localhost:3000/auth/callback` (and your production URL's `/auth/callback`) to the redirect URLs. Email confirmation and magic links use these.
5. **Run it:**

   ```bash
   npm install
   npm run dev
   ```

   Then open [http://localhost:3000](http://localhost:3000).

## How it fits together

| Path | What it is |
| --- | --- |
| `src/app/page.tsx` | Landing page |
| `src/app/login` | Sign in, sign up or magic link |
| `src/app/trips` | Trip list; `trips/[id]` is the planner |
| `src/app/api/geocode` | Place search through OpenStreetMap Nominatim (signed-in users only) |
| `src/app/api/tiktok` | Resolves a TikTok link to a video id and thumbnail |
| `src/proxy.ts` | Refreshes the Supabase session; protects `/trips` |
| `src/components/planner` | Planner UI: days, cards, editors, theme panel, gallery, email import |
| `src/components/map` | Leaflet map, loaded only in the browser |
| `src/lib` | Types, entry-type definitions, themes, dates, email parser, media upload |

Pages read the session and the trip on the server, inside `<Suspense>`. After that, the planner writes directly to Supabase from the browser, and Row Level Security makes sure each user can only ever touch their own rows and files.

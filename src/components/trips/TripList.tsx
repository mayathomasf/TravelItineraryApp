"use client";
/* eslint-disable @next/next/no-img-element -- cover photos come from Supabase Storage */

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { daysUntil, fmtRange } from "@/lib/dates";
import { resolveTheme } from "@/lib/themes";
import type { Trip } from "@/lib/types";
import { TripEditor } from "./TripEditor";

export function TripList({ trips, userId }: { trips: Trip[]; userId: string }) {
  const router = useRouter();
  const [creating, setCreating] = useState(false);

  const upcoming = trips.filter((t) => daysUntil(t.end_date) >= 0);
  const past = trips.filter((t) => daysUntil(t.end_date) < 0).reverse();

  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <button
          onClick={() => setCreating(true)}
          className="group grid h-64 place-items-center rounded-3xl border-2 border-dashed border-(--line-strong)/40 text-(--muted) transition hover:border-(--accent) hover:text-(--accent)"
        >
          <span className="text-center">
            <span className="mx-auto mb-2 grid h-12 w-12 place-items-center rounded-full bg-(--accent) text-white shadow-md transition group-hover:scale-110">
              <Plus size={22} />
            </span>
            <span className="font-medium">Plan a new trip</span>
          </span>
        </button>
        {upcoming.map((t) => (
          <TripCard key={t.id} trip={t} />
        ))}
      </div>

      {past.length > 0 && (
        <>
          <h2 className="font-display mt-14 mb-5 text-2xl text-(--muted)">Past trips</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {past.map((t) => (
              <TripCard key={t.id} trip={t} />
            ))}
          </div>
        </>
      )}

      {creating && (
        <TripEditor
          userId={userId}
          onClose={() => setCreating(false)}
          onSaved={(t) => router.push(`/trips/${t.id}`)}
        />
      )}
    </>
  );
}

function TripCard({ trip }: { trip: Trip }) {
  const theme = resolveTheme(trip.theme);
  const until = daysUntil(trip.start_date);
  const badge = until > 0 ? `in ${until} day${until === 1 ? "" : "s"}` : daysUntil(trip.end_date) >= 0 ? "happening now" : null;

  return (
    <Link
      href={`/trips/${trip.id}`}
      className="group relative block h-64 overflow-hidden rounded-3xl shadow-[0_14px_40px_-18px_rgba(0,0,0,0.35)] transition hover:-translate-y-1"
      style={{ background: `linear-gradient(135deg, ${theme.accent}, ${theme.accent}77)` }}
    >
      {trip.cover_url && (
        <img src={trip.cover_url} alt="" className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105" loading="lazy" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
      {badge && (
        <span className="absolute top-4 right-4 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-[#2b2118]">{badge}</span>
      )}
      <div className="absolute inset-x-0 bottom-0 p-5 text-white">
        <div className="text-3xl">{theme.emoji}</div>
        <div className="font-display mt-1 text-2xl leading-tight">{trip.title}</div>
        <div className="mt-1 text-sm opacity-90">
          {trip.destination && `${trip.destination} · `}
          {fmtRange(trip.start_date, trip.end_date)}
        </div>
      </div>
    </Link>
  );
}

"use client";
/* eslint-disable @next/next/no-img-element -- cover photos come from Supabase Storage */

import { useState } from "react";
import clsx from "clsx";
import { Pencil, Plus } from "lucide-react";
import { ENTRY_ORDER, ENTRY_TYPES, STAY_DEF } from "@/lib/entryTypes";
import { fmtDayLong } from "@/lib/dates";
import { hasPin, stayForNight } from "@/lib/plan";
import type { Entry } from "@/lib/types";
import { EntryCard, StayBar } from "./Cards";
import { usePlanner } from "./context";

export function DaySection({ date, index, entries }: { date: string; index: number; entries: Entry[] }) {
  const { bundle, theme, dayMeta, dayColorOf, open } = usePlanner();
  const meta = dayMeta(date);
  const color = dayColorOf(date);
  const stays = bundle.stays;
  const checkIns = stays.filter((s) => s.check_in_date === date);
  const checkOuts = stays.filter((s) => s.check_out_date === date && s.check_in_date !== date);
  const sleeping = stayForNight(stays, date);
  const showSleeping = sleeping && !checkIns.includes(sleeping);

  // Same numbering as the map pins.
  const pins = new Map(entries.filter(hasPin).map((e, i) => [e.id, i + 1]));

  return (
    <section id={`day-${date}`} className="scroll-mt-28">
      {meta?.cover_url && (
        <img src={meta.cover_url} alt="" className="mb-3 h-36 w-full rounded-(--radius) object-cover sm:h-44" loading="lazy" />
      )}
      <header className="group mb-3 flex items-end gap-3">
        <div
          className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-xl font-bold text-white shadow-sm"
          style={{ background: color }}
          aria-hidden
        >
          {meta?.emoji ?? index + 1}
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-semibold tracking-wider uppercase" style={{ color }}>
            Day {index + 1} · {fmtDayLong(date)}
            {meta?.destination && <span className="text-(--muted)"> · {meta.destination}</span>}
          </div>
          <h3 className={clsx("font-display leading-tight", meta?.title ? "text-2xl" : "text-xl text-(--muted)")}>
            {meta?.title ?? "Untitled day"}
          </h3>
        </div>
        <button
          onClick={() => open({ kind: "day", date })}
          aria-label={`Edit day ${index + 1}`}
          className="rounded-full p-2 text-(--muted) opacity-60 transition group-hover:opacity-100 hover:bg-(--ink)/5"
        >
          <Pencil size={15} />
        </button>
      </header>

      {meta?.notes && <p className="mb-3 rounded-(--radius-sm) bg-(--ink)/[0.04] px-3 py-2 text-sm whitespace-pre-line">{meta.notes}</p>}

      <div className={clsx("relative space-y-2.5 border-l-2 pl-4", theme.density === "compact" ? "ml-5" : "ml-6")} style={{ borderColor: `${color}55` }}>
        {checkOuts.map((s) => (
          <StayBar key={`out-${s.id}`} stay={s} mode="out" />
        ))}
        {entries.map((e) => (
          <EntryCard key={e.id} entry={e} pin={pins.get(e.id)} />
        ))}
        {checkIns.map((s) => (
          <StayBar key={`in-${s.id}`} stay={s} mode="in" />
        ))}
        {showSleeping && <StayBar stay={sleeping} mode="night" />}
        {entries.length === 0 && checkIns.length === 0 && (
          <p className="py-1 text-sm text-(--muted) italic">Nothing planned yet — a free day, or add something below.</p>
        )}
        <AddRow day={date} />
      </div>
    </section>
  );
}

export function AddRow({ day }: { day: string | null }) {
  const { open } = usePlanner();
  const [expanded, setExpanded] = useState(false);

  if (!expanded) {
    return (
      <button
        onClick={() => setExpanded(true)}
        className="flex items-center gap-1.5 rounded-full px-2 py-1 text-sm font-medium text-(--muted) transition hover:bg-(--ink)/5 hover:text-(--ink)"
      >
        <Plus size={15} /> Add {day ? "to this day" : "an idea"}
      </button>
    );
  }
  return (
    <div className="animate-rise flex flex-wrap gap-1.5">
      {ENTRY_ORDER.map((t) => (
        <button
          key={t}
          onClick={() => {
            setExpanded(false);
            open({ kind: "entry", initial: { type: t, day } });
          }}
          className="rounded-full border border-(--line) bg-(--solid)/60 px-3 py-1 text-xs font-medium transition hover:border-transparent hover:text-white"
          onMouseEnter={(e) => (e.currentTarget.style.background = ENTRY_TYPES[t].color)}
          onMouseLeave={(e) => (e.currentTarget.style.background = "")}
        >
          {ENTRY_TYPES[t].emoji} {ENTRY_TYPES[t].label}
        </button>
      ))}
      {day && (
        <button
          onClick={() => {
            setExpanded(false);
            open({ kind: "stay", initial: { check_in_date: day } });
          }}
          className="rounded-full border border-(--line) bg-(--solid)/60 px-3 py-1 text-xs font-medium transition hover:bg-(--ink)/5"
        >
          {STAY_DEF.emoji} {STAY_DEF.label}
        </button>
      )}
      <button onClick={() => setExpanded(false)} className="px-2 text-xs text-(--muted) hover:text-(--ink)">
        Cancel
      </button>
    </div>
  );
}

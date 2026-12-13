"use client";

import clsx from "clsx";
import { ExternalLink, Pencil } from "lucide-react";
import { ENTRY_TYPES, STAY_DEF } from "@/lib/entryTypes";
import { fmtShort, fmtTime, nightsBetween } from "@/lib/dates";
import { cardClass } from "@/lib/themes";
import { detailLine, money, timeRange } from "@/lib/plan";
import type { Entry, Stay } from "@/lib/types";
import { MediaStrip } from "@/components/ui/MediaView";
import { usePlanner } from "./context";

export function EntryCard({ entry, pin }: { entry: Entry; pin?: number }) {
  const { theme, active, select, open, mediaFor } = usePlanner();
  const def = ENTRY_TYPES[entry.type];
  const Icon = def.icon;
  const media = mediaFor("entry", entry.id);
  const compact = theme.density === "compact";
  const isActive = active === entry.id;
  const detail = detailLine(entry);
  const time = timeRange(entry);

  return (
    <article
      id={`card-${entry.id}`}
      onClick={() => select(entry.id)}
      onDoubleClick={() => open({ kind: "entry", entry })}
      className={clsx(
        cardClass(theme),
        "group relative cursor-pointer overflow-hidden rounded-(--radius) transition",
        compact ? "px-3 py-2.5" : "p-4",
        theme.cardStyle === "polaroid" && !compact && "pb-5",
        isActive ? "ring-2 ring-(--accent)" : "hover:-translate-y-px",
      )}
    >
      <span className="absolute top-0 bottom-0 left-0 w-1" style={{ background: def.color }} aria-hidden />
      <div className="flex items-start gap-3">
        <div className="relative shrink-0">
          <span
            className={clsx("grid place-items-center rounded-full text-white", compact ? "h-8 w-8" : "h-10 w-10")}
            style={{ background: def.color }}
          >
            <Icon size={compact ? 15 : 18} />
          </span>
          {pin != null && (
            <span className="absolute -top-1 -right-1 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-(--ink) px-1 text-[10px] font-bold text-(--solid)">
              {pin}
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          {time && <div className="text-xs font-semibold tracking-wide text-(--accent)">{time}</div>}
          <h4 className={clsx("leading-snug font-semibold", compact ? "text-sm" : "text-[15px]")}>{entry.title}</h4>
          {entry.location_name && entry.location_name !== entry.title && (
            <div className="truncate text-xs text-(--muted)">{entry.location_name}</div>
          )}
          {detail && <div className="mt-1 text-xs text-(--muted)">{detail}</div>}
          {!compact && entry.notes && <p className="mt-1.5 line-clamp-3 text-sm whitespace-pre-line opacity-85">{entry.notes}</p>}
          {(entry.cost != null || entry.link) && (
            <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-(--muted)">
              {entry.cost != null && <span>💸 {money(entry.cost)}</span>}
              {entry.link && (
                <a href={entry.link} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="inline-flex items-center gap-1 underline-offset-2 hover:underline">
                  <ExternalLink size={12} /> Link
                </a>
              )}
            </div>
          )}
          {media.length > 0 && (
            <div className="mt-2.5">
              <MediaStrip media={media} size={theme.cardStyle === "polaroid" && !compact ? "h-24 w-24" : compact ? "h-11 w-11" : "h-16 w-16"} />
            </div>
          )}
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            open({ kind: "entry", entry });
          }}
          aria-label={`Edit ${entry.title}`}
          className="shrink-0 rounded-full p-1.5 text-(--muted) opacity-60 transition group-hover:opacity-100 hover:bg-(--ink)/5"
        >
          <Pencil size={14} />
        </button>
      </div>
    </article>
  );
}

/** A slim bar for check-in / check-out / “sleeping at” on a day. */
export function StayBar({ stay, mode }: { stay: Stay; mode: "in" | "out" | "night" }) {
  const { active, select, open, mediaFor } = usePlanner();
  const color = stay.color ?? STAY_DEF.color;
  const nights = nightsBetween(stay.check_in_date, stay.check_out_date);
  const media = mode === "in" ? mediaFor("stay", stay.id) : [];

  const label =
    mode === "in"
      ? `Check in${stay.check_in_time ? ` · ${fmtTime(stay.check_in_time)}` : ""}`
      : mode === "out"
        ? `Check out${stay.check_out_time ? ` · ${fmtTime(stay.check_out_time)}` : ""}`
        : "Sleeping at";

  return (
    <div
      id={mode === "in" ? `card-${stay.id}` : undefined}
      onClick={() => select(stay.id)}
      className={clsx(
        "group flex cursor-pointer items-center gap-3 rounded-(--radius-sm) border border-dashed px-3 py-2 text-sm transition",
        active === stay.id ? "ring-2 ring-(--accent)" : "hover:bg-(--ink)/[0.03]",
        mode === "night" && "opacity-70",
      )}
      style={{ borderColor: color }}
    >
      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-sm" style={{ background: `${color}33` }}>
        {STAY_DEF.emoji}
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-[11px] font-semibold tracking-wide uppercase" style={{ color }}>
          {label}
        </div>
        <div className="truncate font-medium">{stay.name}</div>
        {mode === "in" && (
          <div className="text-xs text-(--muted)">
            {nights} night{nights === 1 ? "" : "s"} · until {fmtShort(stay.check_out_date)}
            {stay.confirmation && ` · #${stay.confirmation}`}
            {stay.cost != null && ` · 💸 ${money(stay.cost)}`}
          </div>
        )}
        {media.length > 0 && (
          <div className="mt-2">
            <MediaStrip media={media} size="h-12 w-12" />
          </div>
        )}
      </div>
      <button
        onClick={(e) => {
          e.stopPropagation();
          open({ kind: "stay", stay });
        }}
        aria-label={`Edit ${stay.name}`}
        className="shrink-0 rounded-full p-1.5 text-(--muted) opacity-60 group-hover:opacity-100 hover:bg-(--ink)/5"
      >
        <Pencil size={14} />
      </button>
    </div>
  );
}

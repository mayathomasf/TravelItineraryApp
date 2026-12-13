import { ENTRY_TYPES, STAY_DEF } from "./entryTypes";
import { fmtTime } from "./dates";
import { DAY_COLORS } from "./themes";
import type { Entry, Stay, TripDay } from "./types";

/** Timed entries first (by time), then untimed ones in the order they were added. */
export function sortEntries(list: Entry[]) {
  return [...list].sort(
    (a, b) => (a.start_time ?? "99:99").localeCompare(b.start_time ?? "99:99") || a.sort_order - b.sort_order,
  );
}

export const dayColor = (day: TripDay | undefined, index: number) => day?.color || DAY_COLORS[index % DAY_COLORS.length];

export function timeRange(e: { start_time: string | null; end_time: string | null }) {
  if (!e.start_time) return "";
  return e.end_time ? `${fmtTime(e.start_time)} – ${fmtTime(e.end_time)}` : fmtTime(e.start_time);
}

/** One line of the most useful type-specific details. */
export function detailLine(e: Entry): string {
  const d = e.details ?? {};
  switch (e.type) {
    case "flight":
      return [d.flight_number, d.from && d.to ? `${d.from} → ${d.to}` : "", d.terminal, d.seat && `Seat ${d.seat}`].filter(Boolean).join(" · ");
    case "food":
      return [d.cuisine, d.reservation].filter(Boolean).join(" · ");
    case "concert":
      return [d.artist, d.doors && `Doors ${fmtTime(d.doors)}`, d.section].filter(Boolean).join(" · ");
    case "activity":
      return [d.provider, d.bring && `Bring: ${d.bring}`].filter(Boolean).join(" · ");
    case "transport":
      return [d.mode, d.to && `→ ${d.to}`].filter(Boolean).join(" · ");
    case "place":
      return d.category ?? "";
    default:
      return "";
  }
}

/** Which stay you're sleeping at on the night of `date` (check-in ≤ date < check-out). */
export const stayForNight = (stays: Stay[], date: string) => stays.find((s) => s.check_in_date <= date && date < s.check_out_date);

export const hasPin = (x: { lat: number | null; lng: number | null }): x is { lat: number; lng: number } =>
  x.lat != null && x.lng != null;

export const entryColor = (e: Entry) => ENTRY_TYPES[e.type]?.color ?? "#888";
export const STAY_COLOR = STAY_DEF.color;

export const money = (n: number) => n.toLocaleString(undefined, { maximumFractionDigits: n % 1 ? 2 : 0 });

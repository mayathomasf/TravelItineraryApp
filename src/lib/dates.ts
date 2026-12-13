import { addDays, differenceInCalendarDays, format, parseISO } from "date-fns";

export const toISO = (d: Date) => format(d, "yyyy-MM-dd");

export function eachDay(start: string, end: string): string[] {
  const s = parseISO(start);
  const n = differenceInCalendarDays(parseISO(end), s);
  if (n < 0 || n > 366) return [];
  return Array.from({ length: n + 1 }, (_, i) => toISO(addDays(s, i)));
}

export const fmtDay = (iso: string) => format(parseISO(iso), "EEE, MMM d");
export const fmtDayLong = (iso: string) => format(parseISO(iso), "EEEE, MMMM d");
export const fmtShort = (iso: string) => format(parseISO(iso), "MMM d");

export function fmtRange(start: string, end: string) {
  const s = parseISO(start);
  const e = parseISO(end);
  if (start === end) return format(s, "MMM d, yyyy");
  if (s.getFullYear() !== e.getFullYear()) return `${format(s, "MMM d, yyyy")} – ${format(e, "MMM d, yyyy")}`;
  if (s.getMonth() === e.getMonth()) return `${format(s, "MMM d")} – ${format(e, "d, yyyy")}`;
  return `${format(s, "MMM d")} – ${format(e, "MMM d, yyyy")}`;
}

export function fmtTime(t?: string | null) {
  if (!t) return "";
  const [h, m] = t.split(":").map(Number);
  const ap = h >= 12 ? "pm" : "am";
  const hh = ((h + 11) % 12) + 1;
  return m ? `${hh}:${String(m).padStart(2, "0")}${ap}` : `${hh}${ap}`;
}

/** "15:00:00" → "15:00" for <input type="time"> */
export const timeInput = (t?: string | null) => (t ? t.slice(0, 5) : "");

export const daysUntil = (iso: string) => differenceInCalendarDays(parseISO(iso), new Date());
export const nightsBetween = (a: string, b: string) => differenceInCalendarDays(parseISO(b), parseISO(a));

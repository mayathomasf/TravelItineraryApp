/**
 * Best-effort parser for pasted confirmation emails (flights, hotels, tickets).
 * It only *pre-fills* an editor — the user always reviews before saving.
 */
import type { EntryType } from "./types";

export interface ParsedEmail {
  kind: EntryType | "stay";
  title: string;
  dates: string[]; // ISO yyyy-mm-dd, in order of appearance
  times: string[]; // HH:mm
  confirmation?: string;
  flightNumber?: string;
  airline?: string;
  from?: string;
  to?: string;
  hotelName?: string;
  checkIn?: string;
  checkOut?: string;
  venue?: string;
  cost?: number;
  link?: string;
}

const MONTHS: Record<string, number> = {
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, sept: 9, oct: 10, nov: 11, dec: 12,
};

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (y: number, m: number, d: number) =>
  m >= 1 && m <= 12 && d >= 1 && d <= 31 ? `${y}-${pad(m)}-${pad(d)}` : null;

function guessYear(m: number, d: number) {
  const now = new Date();
  const y = now.getFullYear();
  const candidate = new Date(y, m - 1, d);
  // Bookings are usually for the future: roll over to next year if the date has passed.
  return candidate.getTime() < now.getTime() - 86400000 * 30 ? y + 1 : y;
}

export function findDates(text: string): string[] {
  const found: { idx: number; v: string }[] = [];
  const push = (idx: number, v: string | null) => v && found.push({ idx, v });
  const mon = "(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\\.?";

  // 2027-03-14
  for (const m of text.matchAll(/\b(20\d{2})-(\d{1,2})-(\d{1,2})\b/g)) push(m.index!, iso(+m[1], +m[2], +m[3]));
  // Mar 14, 2027 / March 14 2027 / Mar 14
  for (const m of text.matchAll(new RegExp(`\\b${mon}\\s+(\\d{1,2})(?:st|nd|rd|th)?,?(?:\\s+(20\\d{2}))?`, "gi"))) {
    const mm = MONTHS[m[1].toLowerCase().slice(0, 3)];
    const dd = +m[2];
    push(m.index!, iso(m[3] ? +m[3] : guessYear(mm, dd), mm, dd));
  }
  // 14 March 2027 / 14 Mar
  for (const m of text.matchAll(new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+${mon},?(?:\\s+(20\\d{2}))?`, "gi"))) {
    const mm = MONTHS[m[2].toLowerCase().slice(0, 3)];
    const dd = +m[1];
    push(m.index!, iso(m[3] ? +m[3] : guessYear(mm, dd), mm, dd));
  }
  // 03/14/2027 (US style)
  for (const m of text.matchAll(/\b(\d{1,2})\/(\d{1,2})\/(20\d{2})\b/g)) {
    const a = +m[1], b = +m[2];
    push(m.index!, a > 12 ? iso(+m[3], b, a) : iso(+m[3], a, b));
  }
  found.sort((a, b) => a.idx - b.idx);
  return [...new Set(found.map((f) => f.v))];
}

export function findTimes(text: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(/\b(\d{1,2}):(\d{2})\s*(am|pm|a\.m\.|p\.m\.)?/gi)) {
    let h = +m[1];
    const ap = m[3]?.toLowerCase().replace(/\./g, "");
    if (ap === "pm" && h < 12) h += 12;
    if (ap === "am" && h === 12) h = 0;
    if (h < 24) out.push(`${pad(h)}:${m[2]}`);
  }
  return [...new Set(out)];
}

function lineAfter(text: string, label: RegExp): string | undefined {
  const m = text.match(new RegExp(`${label.source}\\s*[:\\-]?\\s*([^\\n]{2,80})`, "i"));
  return m?.[1]?.trim();
}

function dateNear(text: string, label: RegExp): string | undefined {
  const m = text.match(new RegExp(`${label.source}[^\\n]{0,60}`, "i"));
  if (!m) return undefined;
  // Look at this line plus the next one (common "Check-in\nFri, Mar 14 2027")
  const start = m.index!;
  const chunk = text.slice(start, start + 140);
  return findDates(chunk)[0];
}

export function parseEmail(raw: string): ParsedEmail {
  const text = raw.replace(/\r/g, "");
  const lower = text.toLowerCase();
  const dates = findDates(text);
  const times = findTimes(text);

  const confirmation = text.match(
    /(?:confirmation|booking|reservation|record locator|order|pnr)\s*(?:number|code|no\.?|#|id)?\s*[:#]?\s*([A-Z0-9][A-Z0-9-]{4,15})\b/i,
  )?.[1];
  const costMatch = text.match(/(?:total|amount|price|paid)[^\d$€£¥]{0,20}[$€£¥]?\s?(\d{1,3}(?:[,.]\d{3})*(?:[.,]\d{2})?)/i);
  const cost = costMatch ? parseFloat(costMatch[1].replace(/,(?=\d{3})/g, "").replace(",", ".")) : undefined;
  const link = text.match(/https?:\/\/[^\s)>\]]+/)?.[0];

  const flightNumber = text.match(/\b([A-Z]{2}|[A-Z]\d|\d[A-Z])\s?(\d{1,4})\b(?=[^\n]*(?:flight|depart|→|->|to\b))/)?.slice(1, 3).join("")
    ?? text.match(/flight\s*(?:number|no\.?|#)?\s*:?\s*([A-Z0-9]{2}\s?\d{1,4})/i)?.[1]?.replace(/\s/g, "");
  const route = text.match(/\b([A-Z]{3})\b\s*(?:→|->|–|—|-|to)\s*\b([A-Z]{3})\b/);

  const isFlight = /\b(flight|boarding|airline|depart(?:ure|s)?|arrival|itinerary)\b/i.test(text) && !!(flightNumber || route);
  const isStay = /\b(check[- ]?in|check[- ]?out|hotel|airbnb|booking\.com|vrbo|hostel|your stay|nights?)\b/i.test(lower);
  const isConcert = /\b(concert|tour|doors|ticketmaster|live nation|axs|dice|seated|general admission|venue)\b/i.test(lower);

  if (isFlight) {
    const airline = text.match(/\b(\w+(?:\s\w+)?\s(?:Airlines|Airways|Air))\b/)?.[1];
    return {
      kind: "flight",
      title: route ? `Flight ${route[1]} → ${route[2]}` : `Flight ${flightNumber ?? ""}`.trim(),
      dates, times, confirmation, cost, link,
      flightNumber, airline, from: route?.[1], to: route?.[2],
    };
  }

  if (isStay && !isConcert) {
    const hotelName =
      lineAfter(text, /(?:hotel|property|accommodation|staying at|your stay at)/) ??
      text.split("\n").map((l) => l.trim()).find((l) => /hotel|inn|suites|resort|hostel|apartment|villa/i.test(l) && l.length < 70);
    const checkIn = dateNear(text, /check[- ]?in/) ?? dates[0];
    const checkOut = dateNear(text, /check[- ]?out/) ?? dates[1];
    return {
      kind: "stay",
      title: hotelName?.replace(/^(at|:)\s*/i, "") ?? "Hotel",
      dates, times, confirmation, cost, link,
      hotelName, checkIn, checkOut,
    };
  }

  if (isConcert) {
    const venue = lineAfter(text, /(?:venue|location|where)/);
    const firstLine = text.split("\n").map((l) => l.trim()).find((l) => l.length > 3 && l.length < 80);
    return { kind: "concert", title: firstLine ?? "Concert", dates, times, confirmation, cost, link, venue };
  }

  const firstLine = text.split("\n").map((l) => l.trim()).find((l) => l.length > 3 && l.length < 80);
  return { kind: "activity", title: firstLine ?? "Booking", dates, times, confirmation, cost, link };
}

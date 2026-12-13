"use client";

import { createContext, useContext } from "react";
import type { Entry, Media, Stay, Theme, Trip, TripBundle, TripDay } from "@/lib/types";

export type EditorState =
  | { kind: "entry"; entry?: Entry; initial?: Partial<Entry> }
  | { kind: "stay"; stay?: Stay; initial?: Partial<Stay> }
  | { kind: "day"; date: string }
  | { kind: "trip" }
  | { kind: "email" }
  | { kind: "theme" }
  | null;

export interface PlannerApi {
  bundle: TripBundle;
  theme: Theme;
  userId: string;
  /** Every date of the trip, in order. */
  days: string[];
  dayMeta: (date: string) => TripDay | undefined;
  dayColorOf: (date: string | null) => string;
  mediaFor: (kind: "entry" | "stay", id: string) => Media[];

  active: string | null;
  select: (id: string | null, opts?: { scroll?: boolean }) => void;
  open: (e: EditorState) => void;

  upsertEntry: (e: Entry) => void;
  removeEntry: (id: string) => void;
  upsertStay: (s: Stay) => void;
  removeStay: (id: string) => void;
  upsertDay: (d: TripDay) => void;
  setTrip: (t: Trip) => void;
  setTheme: (patch: Partial<Theme>) => void;
  applyMedia: (r: { added: Media[]; removed: string[] }) => void;
}

export const PlannerCtx = createContext<PlannerApi | null>(null);

export function usePlanner() {
  const ctx = useContext(PlannerCtx);
  if (!ctx) throw new Error("usePlanner must be used inside <Planner>");
  return ctx;
}

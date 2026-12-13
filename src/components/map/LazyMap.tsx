"use client";

import dynamic from "next/dynamic";

// Leaflet reads `window` on import, so the map only ever renders in the browser.
export const LazyMap = dynamic(() => import("./TripMap"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse rounded-(--radius) bg-(--ink)/[0.06]" />,
});

export type { MapPoint, MapRoute } from "./TripMap";

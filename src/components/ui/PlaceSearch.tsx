"use client";

import { useEffect, useRef, useState } from "react";
import { LoaderCircle, MapPin, Search, X } from "lucide-react";
import type { GeoResult } from "@/lib/types";
import { inputCls } from "./controls";

export interface Place {
  name: string;
  address: string | null;
  lat: number | null;
  lng: number | null;
}

/** Search OpenStreetMap for a place, or keep a typed name without a pin. */
export function PlaceSearch({
  value,
  onChange,
  near,
  placeholder = "Search a place, address or city…",
}: {
  value: Place | null;
  onChange: (p: Place | null) => void;
  near?: { lat: number | null; lng: number | null };
  placeholder?: string;
}) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<GeoResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const term = q.trim();
    if (term.length < 3) return; // the dropdown is hidden below 3 characters
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({ q: term });
        if (near?.lat != null && near?.lng != null) {
          params.set("lat", String(near.lat));
          params.set("lng", String(near.lng));
        }
        const res = await fetch(`/api/geocode?${params}`, { signal: ctrl.signal });
        const j = (await res.json()) as { results?: GeoResult[]; error?: string };
        if (!res.ok) setError(j.error ?? "Search failed");
        setResults(j.results ?? []);
        setOpen(true);
      } catch (e) {
        if ((e as Error).name !== "AbortError") setError("Search failed");
      } finally {
        setLoading(false);
      }
    }, 450);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q, near?.lat, near?.lng]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  if (value) {
    return (
      <div className="flex items-start gap-2 rounded-(--radius-sm) border border-(--line) bg-(--ink)/[0.03] px-3 py-2 text-sm">
        <MapPin size={16} className={value.lat != null ? "mt-0.5 shrink-0 text-(--accent)" : "mt-0.5 shrink-0 text-(--muted)"} />
        <div className="min-w-0 flex-1">
          <div className="truncate font-medium">{value.name}</div>
          <div className="truncate text-xs text-(--muted)">
            {value.lat != null ? value.address : "No map pin — search again to place it on the map"}
          </div>
        </div>
        <button type="button" onClick={() => onChange(null)} aria-label="Clear location" className="rounded-full p-1 text-(--muted) hover:bg-(--ink)/5">
          <X size={14} />
        </button>
      </div>
    );
  }

  return (
    <div ref={boxRef} className="relative">
      <div className="relative">
        <Search size={15} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-(--muted)" />
        <input
          className={`${inputCls} pl-9`}
          value={q}
          placeholder={placeholder}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => results.length && setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              if (results[0] && q.trim().length >= 3) pick(results[0]);
            }
          }}
        />
        {loading && <LoaderCircle size={15} className="absolute top-1/2 right-3 -translate-y-1/2 animate-spin text-(--muted)" />}
      </div>
      {open && q.trim().length >= 3 && (
        <div className="absolute z-50 mt-1 max-h-72 w-full overflow-y-auto rounded-(--radius-sm) border border-(--line) bg-(--solid) py-1 shadow-xl">
          {error && <div className="px-3 py-2 text-xs text-red-600">{error}</div>}
          {results.map((r, i) => (
            <button
              key={`${r.lat},${r.lng},${i}`}
              type="button"
              onClick={() => pick(r)}
              className="flex w-full items-start gap-2 px-3 py-2 text-left text-sm hover:bg-(--ink)/5"
            >
              <MapPin size={14} className="mt-0.5 shrink-0 text-(--accent)" />
              <span className="min-w-0">
                <span className="block truncate font-medium">{r.name}</span>
                <span className="block truncate text-xs text-(--muted)">{r.address}</span>
              </span>
            </button>
          ))}
          {!loading && results.length === 0 && !error && <div className="px-3 py-2 text-xs text-(--muted)">No matches</div>}
          <button
            type="button"
            onClick={() => {
              onChange({ name: q.trim(), address: null, lat: null, lng: null });
              setQ("");
              setOpen(false);
            }}
            className="w-full border-t border-(--line) px-3 py-2 text-left text-xs text-(--muted) hover:bg-(--ink)/5"
          >
            Use “{q.trim()}” without a map pin
          </button>
        </div>
      )}
    </div>
  );

  function pick(r: GeoResult) {
    onChange({ name: r.name, address: r.address, lat: r.lat, lng: r.lng });
    setQ("");
    setResults([]);
    setOpen(false);
  }
}

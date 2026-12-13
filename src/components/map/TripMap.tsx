"use client";

import { useEffect, useMemo } from "react";
import L from "leaflet";
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from "react-leaflet";
import { MAP_STYLES } from "@/lib/themes";
import type { MapStyle } from "@/lib/types";

export interface MapPoint {
  id: string;
  lat: number;
  lng: number;
  label: string;
  color: string;
  kind: "entry" | "stay";
  title: string;
  subtitle?: string;
}

export interface MapRoute {
  id: string;
  color: string;
  coords: [number, number][];
}

export interface TripMapProps {
  points: MapPoint[];
  routes: MapRoute[];
  activeId: string | null;
  onSelect: (id: string) => void;
  mapStyle: MapStyle;
  center: [number, number] | null;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function pinIcon(p: MapPoint, active: boolean) {
  const cls = `db-pin${p.kind === "stay" ? " stay" : ""}${active ? " active" : ""}`;
  return L.divIcon({
    className: "",
    html: `<div class="${cls}" style="--c:${esc(p.color)}"><span>${esc(p.label)}</span></div>`,
    iconSize: p.kind === "stay" ? [34, 34] : [32, 32],
    // The teardrop's tip sits ~39px below its top once rotated.
    iconAnchor: p.kind === "stay" ? [17, 17] : [16, 39],
    popupAnchor: [0, p.kind === "stay" ? -18 : -36],
  });
}

function FitBounds({ points, center }: { points: MapPoint[]; center: [number, number] | null }) {
  const map = useMap();
  const key = points.map((p) => `${p.lat.toFixed(4)},${p.lng.toFixed(4)}`).join("|");
  useEffect(() => {
    if (points.length > 1) map.fitBounds(L.latLngBounds(points.map((p) => [p.lat, p.lng])), { padding: [48, 48], maxZoom: 15 });
    else if (points.length === 1) map.setView([points[0].lat, points[0].lng], 14);
    else if (center) map.setView(center, 11);
    // `key` captures the point positions; re-fit only when they change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, map]);
  return null;
}

function FlyToActive({ points, activeId }: { points: MapPoint[]; activeId: string | null }) {
  const map = useMap();
  useEffect(() => {
    const p = points.find((x) => x.id === activeId);
    if (p) map.flyTo([p.lat, p.lng], Math.max(map.getZoom(), 14), { duration: 0.6 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId]);
  return null;
}

/** Leaflet measures its box once; re-measure when the container resizes (layout changes, theme panel). */
function AutoResize() {
  const map = useMap();
  useEffect(() => {
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(map.getContainer());
    return () => ro.disconnect();
  }, [map]);
  return null;
}

export default function TripMap({ points, routes, activeId, onSelect, mapStyle, center }: TripMapProps) {
  const tiles = MAP_STYLES[mapStyle] ?? MAP_STYLES.voyager;
  const initial = useMemo<[number, number]>(() => (points[0] ? [points[0].lat, points[0].lng] : (center ?? [20, 0])), []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <MapContainer center={initial} zoom={points.length || center ? 11 : 2} scrollWheelZoom className="h-full w-full" zoomControl={false}>
      <TileLayer key={mapStyle} url={tiles.url} attribution={tiles.attribution} />
      {routes.map((r) => (
        <Polyline key={r.id} positions={r.coords} pathOptions={{ color: r.color, weight: 3, opacity: 0.75, dashArray: "6 8" }} />
      ))}
      {points.map((p) => (
        <Marker
          key={p.id}
          position={[p.lat, p.lng]}
          icon={pinIcon(p, p.id === activeId)}
          zIndexOffset={p.id === activeId ? 1000 : p.kind === "stay" ? 100 : 0}
          eventHandlers={{ click: () => onSelect(p.id) }}
        >
          <Popup>
            <div className="text-sm font-semibold">{p.title}</div>
            {p.subtitle && <div className="text-xs text-neutral-500">{p.subtitle}</div>}
          </Popup>
        </Marker>
      ))}
      <FitBounds points={points} center={center} />
      <FlyToActive points={points} activeId={activeId} />
      <AutoResize />
    </MapContainer>
  );
}

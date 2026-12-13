import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { GeoResult } from "@/lib/types";

// Free place search via OpenStreetMap Nominatim (no API key).
// Signed-in users only, to keep within Nominatim's fair-use policy.
export async function GET(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const q = req.nextUrl.searchParams.get("q")?.trim();
  if (!q) return NextResponse.json({ results: [] });

  const params = new URLSearchParams({ q, format: "jsonv2", limit: "10", addressdetails: "0" });
  const lat = Number(req.nextUrl.searchParams.get("lat"));
  const lng = Number(req.nextUrl.searchParams.get("lng"));
  if (Number.isFinite(lat) && Number.isFinite(lng) && (lat || lng)) {
    // Prefer (but don't require) results near the trip destination.
    const d = 0.6;
    params.set("viewbox", `${lng - d},${lat + d},${lng + d},${lat - d}`);
    if (req.nextUrl.searchParams.get("bounded") === "1") params.set("bounded", "1");
  }

  const res = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, {
    headers: {
      "User-Agent": "Driftbook-travel-planner/1.0",
      "Accept-Language": req.headers.get("accept-language") ?? "en",
    },
    next: { revalidate: 86400 },
  });
  if (!res.ok) return NextResponse.json({ error: "Search unavailable", results: [] }, { status: 502 });

  const raw = (await res.json()) as Array<{ name?: string; display_name: string; lat: string; lon: string; type?: string; category?: string }>;
  const results: GeoResult[] = raw.map((r) => ({
    name: r.name || r.display_name.split(",")[0],
    address: r.display_name,
    lat: parseFloat(r.lat),
    lng: parseFloat(r.lon),
    category: r.type?.replace(/_/g, " "),
  }));
  return NextResponse.json({ results });
}

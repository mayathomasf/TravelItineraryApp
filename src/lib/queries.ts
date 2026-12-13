import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "./supabase/server";
import { SUPABASE_KEY, SUPABASE_URL } from "./supabase/env";
import type { Entry, Media, Stay, Trip, TripBundle, TripDay } from "./types";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Signed-in user, or a redirect to /login. Reads cookies, so call it inside <Suspense>. */
export async function requireUser(next = "/trips") {
  await connection(); // always per-request, even before Supabase is configured
  if (!SUPABASE_URL || !SUPABASE_KEY) redirect("/login");
  const sb = await createClient();
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return { sb, user };
}

export async function getTrips() {
  const { sb, user } = await requireUser();
  const { data, error } = await sb.from("trips").select("*").order("start_date", { ascending: true });
  if (error) throw new Error(error.message);
  return { user, trips: (data ?? []) as Trip[] };
}

export async function getTripBundle(id: string): Promise<{ userId: string; bundle: TripBundle }> {
  if (!UUID.test(id)) notFound();
  const { sb, user } = await requireUser(`/trips/${id}`);
  const [trip, days, stays, entries, media] = await Promise.all([
    sb.from("trips").select("*").eq("id", id).maybeSingle(),
    sb.from("trip_days").select("*").eq("trip_id", id),
    sb.from("stays").select("*").eq("trip_id", id).order("check_in_date"),
    sb.from("entries").select("*").eq("trip_id", id).order("sort_order"),
    sb.from("media").select("*").eq("trip_id", id).order("created_at"),
  ]);
  const err = trip.error ?? days.error ?? stays.error ?? entries.error ?? media.error;
  if (err) throw new Error(err.message);
  if (!trip.data) notFound();
  return {
    userId: user.id,
    bundle: {
      trip: trip.data as Trip,
      days: (days.data ?? []) as TripDay[],
      stays: (stays.data ?? []) as Stay[],
      entries: (entries.data ?? []) as Entry[],
      media: (media.data ?? []) as Media[],
    },
  };
}

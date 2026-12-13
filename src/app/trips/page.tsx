import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { LogOut } from "lucide-react";
import { getTrips } from "@/lib/queries";
import { TripList } from "@/components/trips/TripList";

export const metadata: Metadata = { title: "My trips · Driftbook" };

export default function TripsPage() {
  return (
    <div className="themed min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Link href="/" className="font-display text-2xl">
          Driftbook<span className="text-(--accent)">.</span>
        </Link>
        <form action="/auth/signout" method="post">
          <button className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-(--muted) hover:bg-black/5 hover:text-(--ink)">
            <LogOut size={15} /> Sign out
          </button>
        </form>
      </header>
      <main className="mx-auto max-w-6xl px-5 pb-24 sm:px-8">
        <h1 className="font-display mt-4 mb-8 text-4xl sm:text-5xl">Your trips</h1>
        <Suspense fallback={<TripGridSkeleton />}>
          <TripsLoader />
        </Suspense>
      </main>
    </div>
  );
}

async function TripsLoader() {
  const { user, trips } = await getTrips();
  return <TripList trips={trips} userId={user.id} />;
}

function TripGridSkeleton() {
  return (
    <div className="grid animate-pulse gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-64 rounded-3xl bg-black/[0.06]" />
      ))}
    </div>
  );
}

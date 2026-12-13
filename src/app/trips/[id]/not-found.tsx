import Link from "next/link";

export default function TripNotFound() {
  return (
    <main className="grid min-h-screen place-items-center px-6 text-center">
      <div>
        <div className="text-5xl">🧭</div>
        <h1 className="font-display mt-3 text-3xl">We couldn&apos;t find that trip</h1>
        <p className="mt-2 text-sm text-[#7a6a58]">It may have been deleted, or it belongs to another account.</p>
        <Link href="/trips" className="mt-5 inline-block rounded-full bg-[#e07a5f] px-5 py-2 text-sm font-medium text-white">
          Back to my trips
        </Link>
      </div>
    </main>
  );
}

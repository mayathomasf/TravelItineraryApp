import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in · Driftbook" };

export default function LoginPage() {
  return (
    <div className="themed grid min-h-screen lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-[linear-gradient(160deg,#e07a5f,#c06c84_55%,#3d5a80)] p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <Link href="/" className="font-display text-3xl">
          Driftbook.
        </Link>
        <div>
          <p className="font-display text-5xl leading-tight">Plan trips that look like you.</p>
          <p className="mt-4 max-w-md text-white/85">
            Flights, hotels, concerts, hidden cafés and the TikToks that inspired them — on one map, in one beautiful itinerary.
          </p>
        </div>
        <div className="flex gap-3 text-3xl" aria-hidden>
          ✈️ 🌴 🎶 🍝 🗼
        </div>
      </aside>
      <main className="grid place-items-center px-6 py-16">
        <div className="w-full max-w-sm">
          <Link href="/" className="font-display mb-10 block text-3xl lg:hidden">
            Driftbook<span className="text-(--accent)">.</span>
          </Link>
          <Suspense>
            <LoginForm />
          </Suspense>
        </div>
      </main>
    </div>
  );
}

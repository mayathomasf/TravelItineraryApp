import Link from "next/link";
import { BedDouble, Mail, MapPin, Music, Palette, Plane, Sparkles } from "lucide-react";

const FEATURES = [
  { icon: MapPin, title: "Map-first", text: "Every place you add drops a numbered pin, with each day's route drawn in its own colour." },
  { icon: Plane, title: "Flights to concerts", text: "Flights, hotels, restaurants, shows, trains and notes — each with the fields that matter." },
  { icon: Mail, title: "Paste a confirmation", text: "Drop in a booking email and Driftbook pre-fills the dates, times and confirmation codes." },
  { icon: Sparkles, title: "Photos & TikToks", text: "Attach photos, videos and the TikToks that sold you on a spot. They play right in the plan." },
  { icon: Palette, title: "Make it yours", text: "Fonts, colours, card styles, map styles and stickers. Every trip can have its own look." },
  { icon: BedDouble, title: "Know where you sleep", text: "Check-ins, check-outs and the hotel for each night show up on the right days." },
];

const SAMPLE = [
  { time: "9am", title: "Pastéis de Belém", place: "Belém", color: "#f2a541", icon: "🥐" },
  { time: "11am", title: "Jerónimos Monastery", place: "Praça do Império", color: "#e07a5f", icon: "📍" },
  { time: "8pm", title: "Rosalía — Motomami", place: "MEO Arena", color: "#c06c84", icon: "🎵" },
];

export default function Home() {
  return (
    <div className="themed min-h-screen overflow-hidden">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <span className="font-display text-2xl">
          Driftbook<span className="text-(--accent)">.</span>
        </span>
        <Link href="/login" className="rounded-full px-4 py-2 text-sm font-medium hover:bg-black/5">
          Sign in
        </Link>
      </header>

      <main className="mx-auto max-w-6xl px-5 sm:px-8">
        <section className="grid items-center gap-12 py-12 lg:grid-cols-[1.1fr_1fr] lg:py-20">
          <div>
            <p className="mb-4 inline-flex rounded-full bg-white/60 px-3 py-1 text-xs font-semibold tracking-wide text-(--accent) uppercase">
              A travel planner with taste
            </p>
            <h1 className="font-display text-5xl leading-[1.02] sm:text-7xl">
              Plan trips that <em className="text-(--accent)">look like you.</em>
            </h1>
            <p className="mt-6 max-w-lg text-lg text-(--muted)">
              One beautiful, map-first itinerary for every flight, hotel, concert, café and TikTok find, laid out day by day.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/trips" className="rounded-full bg-(--accent) px-6 py-3 font-medium text-white shadow-lg shadow-(--accent)/30 transition hover:brightness-95">
                Start planning — it&apos;s free
              </Link>
              <Link href="/login" className="rounded-full px-6 py-3 font-medium hover:bg-black/5">
                I have an account
              </Link>
            </div>
          </div>

          {/* A static preview of a day card */}
          <div className="relative" aria-hidden>
            <div className="absolute -top-10 -right-16 h-72 w-72 rounded-full bg-[#c06c84]/25 blur-3xl" />
            <div className="absolute -bottom-10 -left-10 h-64 w-64 rounded-full bg-[#f2a541]/25 blur-3xl" />
            <div className="relative rotate-[1.5deg] rounded-[28px] border border-black/5 bg-white/70 p-6 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.35)] backdrop-blur-md">
              <div className="flex items-end gap-3">
                <div className="grid h-12 w-12 place-items-center rounded-2xl bg-[#e07a5f] text-xl">🌸</div>
                <div>
                  <div className="text-xs font-semibold tracking-wider text-[#e07a5f] uppercase">Day 2 · Saturday, March 15</div>
                  <div className="font-display text-2xl">Belém & a big night out</div>
                </div>
              </div>
              <div className="mt-5 ml-6 space-y-2.5 border-l-2 border-[#e07a5f]/30 pl-4">
                {SAMPLE.map((s, i) => (
                  <div key={s.title} className="flex items-center gap-3 rounded-2xl border border-black/5 bg-white/80 p-3">
                    <span className="relative grid h-10 w-10 place-items-center rounded-full text-lg" style={{ background: `${s.color}33` }}>
                      {s.icon}
                      <span className="absolute -top-1 -right-1 grid h-4 w-4 place-items-center rounded-full bg-[#2b2118] text-[10px] font-bold text-white">{i + 1}</span>
                    </span>
                    <div>
                      <div className="text-xs font-semibold text-[#e07a5f]">{s.time}</div>
                      <div className="text-sm font-semibold">{s.title}</div>
                      <div className="text-xs text-(--muted)">{s.place}</div>
                    </div>
                  </div>
                ))}
                <div className="flex items-center gap-3 rounded-xl border border-dashed border-[#81b29a] px-3 py-2 text-sm">
                  🛏️ <span className="font-medium">Sleeping at Memmo Alfama</span>
                </div>
              </div>
            </div>
            <div className="absolute -bottom-6 -left-4 flex -rotate-6 items-center gap-2 rounded-2xl bg-[#2b2118] px-4 py-3 text-sm text-white shadow-xl">
              <Music size={16} /> Tickets attached
            </div>
          </div>
        </section>

        <section className="grid gap-5 pb-24 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="rounded-3xl border border-black/5 bg-white/55 p-6 backdrop-blur">
              <f.icon size={22} className="text-(--accent)" />
              <h2 className="font-display mt-3 text-xl">{f.title}</h2>
              <p className="mt-1 text-sm text-(--muted)">{f.text}</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}

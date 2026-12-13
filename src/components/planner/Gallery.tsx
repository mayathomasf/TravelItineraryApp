"use client";
/* eslint-disable @next/next/no-img-element -- user uploads come from Supabase Storage */

import { useState } from "react";
import { Play } from "lucide-react";
import { fmtShort } from "@/lib/dates";
import { commitDraft } from "@/lib/media";
import { toast } from "@/lib/toast";
import { emptyDraft, type Media } from "@/lib/types";
import { Lightbox } from "@/components/ui/MediaView";
import { MediaPicker } from "@/components/ui/MediaPicker";
import { Button } from "@/components/ui/controls";
import { cardClass } from "@/lib/themes";
import { usePlanner } from "./context";

/** Every photo, video and TikTok of the trip in one masonry wall. */
export function Gallery() {
  const { bundle, theme, userId, applyMedia } = usePlanner();
  const [open, setOpen] = useState<Media | null>(null);
  const [draft, setDraft] = useState(emptyDraft);
  const [saving, setSaving] = useState(false);

  const entryById = new Map(bundle.entries.map((e) => [e.id, e]));
  const stayById = new Map(bundle.stays.map((s) => [s.id, s]));
  const context = (m: Media) => {
    const e = m.entry_id ? entryById.get(m.entry_id) : undefined;
    if (e) return `${e.title}${e.day ? ` · ${fmtShort(e.day)}` : ""}`;
    const s = m.stay_id ? stayById.get(m.stay_id) : undefined;
    if (s) return `🛏️ ${s.name}`;
    return m.day ? fmtShort(m.day) : null;
  };

  async function upload() {
    setSaving(true);
    try {
      applyMedia(await commitDraft(draft, [], { userId, tripId: bundle.trip.id }));
      setDraft(emptyDraft());
      toast("Added to the gallery", "success");
    } catch (e) {
      toast((e as Error).message, "error");
    } finally {
      setSaving(false);
    }
  }

  const media = [...bundle.media].sort((a, b) => b.created_at.localeCompare(a.created_at));

  return (
    <div className="space-y-5">
      <div className={`${cardClass(theme)} space-y-3 rounded-(--radius) p-4`}>
        <div className="text-sm font-medium">Add moodboard photos, videos or TikToks</div>
        <MediaPicker existing={[]} draft={draft} onDraft={setDraft} />
        {draft.adds.length > 0 && (
          <Button onClick={upload} loading={saving}>
            Upload {draft.adds.length} item{draft.adds.length === 1 ? "" : "s"}
          </Button>
        )}
      </div>

      {media.length === 0 ? (
        <p className="py-10 text-center text-(--muted)">
          No photos yet. Add some here, or attach them to plans and stays — they&apos;ll all show up in this wall.
        </p>
      ) : (
        <div className="masonry">
          {media.map((m) => {
            const ctx = context(m);
            return (
              <button
                key={m.id}
                onClick={() => setOpen(m)}
                className={`${cardClass(theme)} block w-full overflow-hidden rounded-(--radius) text-left transition hover:-translate-y-0.5 ${theme.cardStyle === "polaroid" ? "p-2 pb-3" : ""}`}
              >
                {m.kind === "photo" && <img src={m.url} alt={m.caption ?? ""} className="w-full rounded-[calc(var(--radius)-6px)]" loading="lazy" />}
                {m.kind === "video" && (
                  <div className="relative">
                    <video src={m.url} muted preload="metadata" className="w-full rounded-[calc(var(--radius)-6px)]" />
                    <Play size={30} className="absolute inset-0 m-auto fill-white text-white drop-shadow" />
                  </div>
                )}
                {m.kind === "tiktok" && (
                  <div className="relative aspect-[9/14] bg-gradient-to-br from-[#25f4ee] via-black to-[#fe2c55]">
                    {m.meta?.thumbnail && <img src={m.meta.thumbnail} alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" loading="lazy" />}
                    <Play size={30} className="absolute inset-0 m-auto fill-white text-white drop-shadow" />
                    <span className="absolute top-2 left-2 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-bold text-white">TikTok</span>
                  </div>
                )}
                {(m.caption || ctx || m.meta?.title) && (
                  <div className="px-2 pt-2 pb-1 text-xs">
                    {(m.caption || m.meta?.title) && <div className="line-clamp-2 font-medium">{m.caption || m.meta?.title}</div>}
                    {ctx && <div className="text-(--muted)">{ctx}</div>}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      )}
      <Lightbox media={open} onClose={() => setOpen(null)} />
    </div>
  );
}

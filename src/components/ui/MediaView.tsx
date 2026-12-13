"use client";
/* eslint-disable @next/next/no-img-element -- user uploads and TikTok thumbnails come from arbitrary hosts */

import { useState } from "react";
import { Play } from "lucide-react";
import type { Media } from "@/lib/types";
import { Modal } from "./Modal";

export function TikTokEmbed({ videoId }: { videoId: string }) {
  return (
    <div className="mx-auto aspect-[9/16] w-full max-w-[340px] overflow-hidden rounded-(--radius-sm) bg-black">
      <iframe
        src={`https://www.tiktok.com/player/v1/${videoId}?rel=0&description=1`}
        title="TikTok video"
        className="h-full w-full"
        allow="encrypted-media; fullscreen; picture-in-picture"
        allowFullScreen
      />
    </div>
  );
}

/** Square-ish thumbnail for a media row. */
export function MediaThumb({ m, className = "h-16 w-16" }: { m: Pick<Media, "kind" | "url" | "meta">; className?: string }) {
  if (m.kind === "photo") return <img src={m.url} alt="" className={`${className} rounded-xl object-cover`} loading="lazy" />;
  if (m.kind === "video")
    return (
      <div className={`${className} relative overflow-hidden rounded-xl bg-black`}>
        <video src={m.url} className="h-full w-full object-cover" muted preload="metadata" />
        <Play size={18} className="absolute inset-0 m-auto fill-white text-white" />
      </div>
    );
  return (
    <div className={`${className} relative overflow-hidden rounded-xl bg-gradient-to-br from-[#25f4ee] via-black to-[#fe2c55]`}>
      {m.meta?.thumbnail && <img src={m.meta.thumbnail} alt="" className="h-full w-full object-cover" loading="lazy" referrerPolicy="no-referrer" />}
      <span className="absolute right-1 bottom-1 rounded bg-black/70 px-1 text-[9px] font-bold text-white">TikTok</span>
      <Play size={18} className="absolute inset-0 m-auto fill-white text-white drop-shadow" />
    </div>
  );
}

export function MediaFull({ m }: { m: Media }) {
  if (m.kind === "photo") return <img src={m.url} alt={m.caption ?? ""} className="mx-auto max-h-[70vh] rounded-(--radius-sm)" />;
  if (m.kind === "video") return <video src={m.url} controls autoPlay className="mx-auto max-h-[70vh] rounded-(--radius-sm)" />;
  if (m.kind === "tiktok" && m.meta?.videoId) return <TikTokEmbed videoId={m.meta.videoId} />;
  return (
    <a href={m.url} target="_blank" rel="noreferrer" className="underline">
      {m.url}
    </a>
  );
}

/** A strip of thumbnails that open in a lightbox. */
export function MediaStrip({ media, size = "h-16 w-16", max = 5 }: { media: Media[]; size?: string; max?: number }) {
  const [open, setOpen] = useState<Media | null>(null);
  if (!media.length) return null;
  const shown = media.slice(0, max);
  return (
    <>
      <div className="flex flex-wrap gap-2">
        {shown.map((m, i) => (
          <button
            key={m.id}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setOpen(m);
            }}
            className="relative transition hover:scale-[1.03]"
          >
            <MediaThumb m={m} className={size} />
            {i === shown.length - 1 && media.length > max && (
              <span className="absolute inset-0 grid place-items-center rounded-xl bg-black/50 text-sm font-semibold text-white">
                +{media.length - max}
              </span>
            )}
          </button>
        ))}
      </div>
      <Lightbox media={open} onClose={() => setOpen(null)} />
    </>
  );
}

export function Lightbox({ media, onClose }: { media: Media | null; onClose: () => void }) {
  return (
    <Modal open={!!media} onClose={onClose} title={media?.caption || (media?.kind === "tiktok" ? media.meta?.title || "TikTok" : "Memory")} width={720}>
      {media && <MediaFull m={media} />}
    </Modal>
  );
}

"use client";
/* eslint-disable @next/next/no-img-element -- local previews are blob: URLs */

import { useRef, useState } from "react";
import { ImagePlus, Play, X } from "lucide-react";
import type { Media, MediaDraft, PendingMedia } from "@/lib/types";
import { uid } from "@/lib/uid";
import { toast } from "@/lib/toast";
import { Button, inputCls } from "./controls";
import { MediaThumb } from "./MediaView";

const MAX_MB = 50;

/** Pick photos, videos and TikToks for an entry/stay. Nothing is uploaded until the editor saves. */
export function MediaPicker({ existing, draft, onDraft }: { existing: Media[]; draft: MediaDraft; onDraft: (d: MediaDraft) => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false);

  const kept = existing.filter((m) => !draft.removes.includes(m.id));

  function addFiles(files: FileList | null) {
    if (!files) return;
    const adds: PendingMedia[] = [];
    for (const file of Array.from(files)) {
      const kind = file.type.startsWith("video/") ? "video" : file.type.startsWith("image/") ? "photo" : null;
      if (!kind) continue;
      if (file.size > MAX_MB * 1024 * 1024) {
        toast(`${file.name} is over ${MAX_MB} MB`, "error");
        continue;
      }
      adds.push({ tempId: uid(), kind, file, preview: URL.createObjectURL(file) });
    }
    onDraft({ ...draft, adds: [...draft.adds, ...adds] });
  }

  async function addTikTok() {
    const url = link.trim();
    if (!url) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/tiktok?url=${encodeURIComponent(url)}`);
      const j = (await res.json()) as { videoId?: string; url?: string; title?: string; thumbnail?: string; error?: string };
      if (!res.ok || !j.videoId) throw new Error(j.error ?? "Couldn't read that TikTok");
      onDraft({
        ...draft,
        adds: [...draft.adds, { tempId: uid(), kind: "tiktok", url: j.url ?? url, videoId: j.videoId, title: j.title, thumbnail: j.thumbnail }],
      });
      setLink("");
    } catch (e) {
      toast((e as Error).message, "error");
    } finally {
      setBusy(false);
    }
  }

  function dropPending(p: PendingMedia) {
    if (p.kind !== "tiktok") URL.revokeObjectURL(p.preview);
    onDraft({ ...draft, adds: draft.adds.filter((a) => a.tempId !== p.tempId) });
  }

  return (
    <div className="space-y-3">
      {(kept.length > 0 || draft.adds.length > 0) && (
        <div className="flex flex-wrap gap-2">
          {kept.map((m) => (
            <Tile key={m.id} onRemove={() => onDraft({ ...draft, removes: [...draft.removes, m.id] })}>
              <MediaThumb m={m} className="h-20 w-20" />
            </Tile>
          ))}
          {draft.adds.map((p) => (
            <Tile key={p.tempId} onRemove={() => dropPending(p)} pending>
              {p.kind === "photo" && <img src={p.preview} alt="" className="h-20 w-20 rounded-xl object-cover" />}
              {p.kind === "video" && (
                <div className="relative h-20 w-20 overflow-hidden rounded-xl bg-black">
                  <video src={p.preview} className="h-full w-full object-cover" muted />
                  <Play size={18} className="absolute inset-0 m-auto fill-white text-white" />
                </div>
              )}
              {p.kind === "tiktok" && <MediaThumb m={{ kind: "tiktok", url: p.url, meta: { thumbnail: p.thumbnail ?? "" } }} className="h-20 w-20" />}
            </Tile>
          ))}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <input ref={fileRef} type="file" accept="image/*,video/*" multiple hidden onChange={(e) => (addFiles(e.target.files), (e.target.value = ""))} />
        <Button type="button" variant="soft" size="sm" onClick={() => fileRef.current?.click()}>
          <ImagePlus size={14} /> Photos & videos
        </Button>
        <div className="flex min-w-[220px] flex-1 gap-2">
          <input
            className={`${inputCls} py-1.5 text-xs`}
            placeholder="Paste a TikTok link"
            value={link}
            onChange={(e) => setLink(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                void addTikTok();
              }
            }}
          />
          <Button type="button" variant="soft" size="sm" onClick={addTikTok} loading={busy} disabled={!link.trim()}>
            Add
          </Button>
        </div>
      </div>
    </div>
  );
}

function Tile({ children, onRemove, pending }: { children: React.ReactNode; onRemove: () => void; pending?: boolean }) {
  return (
    <div className="relative">
      {children}
      {pending && <span className="absolute bottom-1 left-1 rounded bg-(--accent) px-1 text-[9px] font-bold text-white">NEW</span>}
      <button
        type="button"
        onClick={onRemove}
        aria-label="Remove"
        className="absolute -top-1.5 -right-1.5 grid h-5 w-5 place-items-center rounded-full bg-(--ink) text-(--solid) shadow"
      >
        <X size={12} />
      </button>
    </div>
  );
}

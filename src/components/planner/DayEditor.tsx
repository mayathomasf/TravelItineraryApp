"use client";
/* eslint-disable @next/next/no-img-element -- cover photos come from Supabase Storage */

import { useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { fmtDayLong } from "@/lib/dates";
import { removeFiles, storagePathFromUrl, uploadFile } from "@/lib/media";
import { DAY_COLORS, STICKERS } from "@/lib/themes";
import { toast } from "@/lib/toast";
import type { TripDay } from "@/lib/types";
import { Modal } from "@/components/ui/Modal";
import { Button, Field, StickerPicker, Swatches, inputCls } from "@/components/ui/controls";
import { usePlanner } from "./context";

export function DayEditor({ date, onClose }: { date: string; onClose: () => void }) {
  const { bundle, userId, days, dayMeta, dayColorOf, upsertDay } = usePlanner();
  const meta = dayMeta(date);
  const index = days.indexOf(date);

  const [title, setTitle] = useState(meta?.title ?? "");
  const [destination, setDestination] = useState(meta?.destination ?? "");
  const [emoji, setEmoji] = useState(meta?.emoji ?? null);
  const [color, setColor] = useState(meta?.color ?? dayColorOf(date));
  const [notes, setNotes] = useState(meta?.notes ?? "");
  const [cover, setCover] = useState<{ file: File; preview: string } | null>(null);
  const [clearCover, setClearCover] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const shownCover = cover?.preview ?? (clearCover ? null : meta?.cover_url);

  async function save() {
    setSaving(true);
    try {
      let cover_url = clearCover ? null : (meta?.cover_url ?? null);
      if (cover) cover_url = (await uploadFile(cover.file, userId, bundle.trip.id)).url;
      const { data, error } = await createClient()
        .from("trip_days")
        .upsert(
          {
            trip_id: bundle.trip.id,
            date,
            title: title.trim() || null,
            destination: destination.trim() || null,
            emoji,
            color,
            notes: notes.trim() || null,
            cover_url,
          },
          { onConflict: "trip_id,date" },
        )
        .select()
        .single();
      if (error) throw new Error(error.message);
      if (meta?.cover_url && meta.cover_url !== cover_url) await removeFiles([storagePathFromUrl(meta.cover_url)]);
      upsertDay(data as TripDay);
      onClose();
    } catch (e) {
      toast((e as Error).message, "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={`Day ${index + 1} · ${fmtDayLong(date)}`}
      footer={
        <>
          <div className="flex-1" />
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save} loading={saving}>
            Save day
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Day title">
          <input autoFocus className={`${inputCls} text-base`} value={title} placeholder="e.g. Sintra day trip" onChange={(e) => setTitle(e.target.value)} />
        </Field>
        <Field label="Where you'll be" hint="Handy for multi-city trips">
          <input className={inputCls} value={destination} placeholder="e.g. Porto" onChange={(e) => setDestination(e.target.value)} />
        </Field>
        <Field label="Sticker">
          <div className="flex items-center gap-2">
            <StickerPicker options={STICKERS} value={emoji} onChange={setEmoji} />
            {emoji && (
              <button type="button" onClick={() => setEmoji(null)} className="text-xs text-(--muted) underline">
                none
              </button>
            )}
          </div>
        </Field>
        <Field label="Colour">
          <Swatches colors={DAY_COLORS} value={color} onChange={setColor} />
        </Field>
        <Field label="Cover photo">
          {shownCover ? (
            <div className="relative">
              <img src={shownCover} alt="" className="h-36 w-full rounded-(--radius-sm) object-cover" />
              <button
                type="button"
                aria-label="Remove cover"
                onClick={() => {
                  if (cover) URL.revokeObjectURL(cover.preview);
                  setCover(null);
                  setClearCover(true);
                }}
                className="absolute top-2 right-2 grid h-7 w-7 place-items-center rounded-full bg-black/60 text-white"
              >
                <X size={14} />
              </button>
            </div>
          ) : (
            <Button type="button" variant="soft" size="sm" onClick={() => fileRef.current?.click()}>
              <ImagePlus size={14} /> Choose a photo
            </Button>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) setCover({ file: f, preview: URL.createObjectURL(f) });
              e.target.value = "";
            }}
          />
        </Field>
        <Field label="Notes for the day">
          <textarea className={`${inputCls} min-h-20`} value={notes} placeholder="Wear comfy shoes — lots of hills" onChange={(e) => setNotes(e.target.value)} />
        </Field>
      </div>
    </Modal>
  );
}

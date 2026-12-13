"use client";
/* eslint-disable @next/next/no-img-element -- cover photos come from Supabase Storage */

import { useRef, useState } from "react";
import { ImagePlus, Trash2, X } from "lucide-react";
import { addDays, format } from "date-fns";
import { createClient } from "@/lib/supabase/client";
import { nightsBetween } from "@/lib/dates";
import { removeFiles, removeTripFolder, storagePathFromUrl, uploadFile } from "@/lib/media";
import { STICKERS, resolveTheme } from "@/lib/themes";
import { toast } from "@/lib/toast";
import type { Trip } from "@/lib/types";
import { uid } from "@/lib/uid";
import { Modal } from "@/components/ui/Modal";
import { Button, Field, StickerPicker, inputCls } from "@/components/ui/controls";
import { PlaceSearch, type Place } from "@/components/ui/PlaceSearch";

const ymd = (d: Date) => format(d, "yyyy-MM-dd");

export function TripEditor({
  trip,
  userId,
  onSaved,
  onDeleted,
  onClose,
}: {
  trip?: Trip;
  userId: string;
  onSaved: (t: Trip) => void;
  onDeleted?: () => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(trip?.title ?? "");
  const [place, setPlace] = useState<Place | null>(
    trip?.destination ? { name: trip.destination, address: null, lat: trip.lat, lng: trip.lng } : null,
  );
  const [start, setStart] = useState(trip?.start_date ?? ymd(addDays(new Date(), 30)));
  const [end, setEnd] = useState(trip?.end_date ?? ymd(addDays(new Date(), 35)));
  const [emoji, setEmoji] = useState(resolveTheme(trip?.theme).emoji);
  const [cover, setCover] = useState<{ file: File; preview: string } | null>(null);
  const [clearCover, setClearCover] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const shownCover = cover?.preview ?? (clearCover ? null : trip?.cover_url);
  const nights = start && end ? nightsBetween(start, end) : 0;

  async function save() {
    const finalTitle = title.trim() || (place ? `${place.name} trip` : "");
    if (!finalTitle) return toast("Name your trip", "error");
    if (!start || !end || end < start) return toast("The trip has to end on or after it starts", "error");
    if (nights > 366) return toast("Trips can be up to a year long", "error");

    setSaving(true);
    const sb = createClient();
    const id = trip?.id ?? uid();
    try {
      let cover_url = clearCover ? null : (trip?.cover_url ?? null);
      if (cover) cover_url = (await uploadFile(cover.file, userId, id)).url;
      const row = {
        title: finalTitle,
        destination: place?.name ?? null,
        lat: place?.lat ?? null,
        lng: place?.lng ?? null,
        start_date: start,
        end_date: end,
        cover_url,
        theme: { ...(trip?.theme ?? {}), emoji },
      };
      const q = trip ? sb.from("trips").update(row).eq("id", id) : sb.from("trips").insert({ id, ...row });
      const { data, error } = await q.select().single();
      if (error) throw new Error(error.message);
      if (trip?.cover_url && trip.cover_url !== cover_url) await removeFiles([storagePathFromUrl(trip.cover_url)]);
      onSaved(data as Trip);
    } catch (e) {
      toast((e as Error).message, "error");
      setSaving(false);
    }
  }

  async function remove() {
    if (!trip || !confirm(`Delete “${trip.title}” and everything in it? This can't be undone.`)) return;
    setSaving(true);
    const { error } = await createClient().from("trips").delete().eq("id", trip.id);
    if (error) {
      setSaving(false);
      return toast(error.message, "error");
    }
    await removeTripFolder(userId, trip.id);
    onDeleted?.();
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={trip ? "Trip settings" : "Plan a new trip"}
      footer={
        <>
          {trip && (
            <Button variant="danger" onClick={remove} disabled={saving}>
              <Trash2 size={14} /> Delete trip
            </Button>
          )}
          <div className="flex-1" />
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save} loading={saving}>
            {trip ? "Save" : "Create trip"}
          </Button>
        </>
      }
    >
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          void save();
        }}
      >
        <Field label="Where to?">
          <PlaceSearch
            value={place}
            placeholder="Search a city or region…"
            onChange={(p) => {
              setPlace(p);
              if (p && !title.trim()) setTitle(`${p.name} ${emoji}`.trim());
            }}
          />
        </Field>
        <Field label="Trip name">
          <input autoFocus={!!trip} className={`${inputCls} text-base`} value={title} placeholder="e.g. Lisbon in spring" onChange={(e) => setTitle(e.target.value)} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="From">
            <input type="date" className={inputCls} value={start} onChange={(e) => setStart(e.target.value)} />
          </Field>
          <Field label="To" hint={nights >= 0 ? `${nights + 1} day${nights ? "s" : ""}` : undefined}>
            <input type="date" className={inputCls} value={end} min={start} onChange={(e) => setEnd(e.target.value)} />
          </Field>
        </div>
        {trip && (
          <p className="text-xs text-(--muted)">If you shorten the dates, plans on removed days move to Ideas — nothing is deleted.</p>
        )}
        <Field label="Sticker">
          <StickerPicker options={STICKERS} value={emoji} onChange={setEmoji} />
        </Field>
        <Field label="Cover photo">
          {shownCover ? (
            <div className="relative">
              <img src={shownCover} alt="" className="h-40 w-full rounded-(--radius-sm) object-cover" />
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
        <button type="submit" hidden />
      </form>
    </Modal>
  );
}

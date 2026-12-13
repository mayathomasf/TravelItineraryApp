"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { nightsBetween, timeInput } from "@/lib/dates";
import { commitDraft, removeFiles } from "@/lib/media";
import { DAY_COLORS } from "@/lib/themes";
import { toast } from "@/lib/toast";
import { emptyDraft, type Stay } from "@/lib/types";
import { Modal } from "@/components/ui/Modal";
import { Button, Field, Swatches, inputCls } from "@/components/ui/controls";
import { PlaceSearch, type Place } from "@/components/ui/PlaceSearch";
import { MediaPicker } from "@/components/ui/MediaPicker";
import { usePlanner } from "./context";

export function StayEditor({ stay, initial, onClose }: { stay?: Stay; initial?: Partial<Stay>; onClose: () => void }) {
  const { bundle, userId, upsertStay, removeStay, applyMedia, mediaFor } = usePlanner();
  const trip = bundle.trip;
  const seed: Partial<Stay> = { ...stay, ...initial };

  const [name, setName] = useState(seed.name ?? "");
  const [place, setPlace] = useState<Place | null>(
    seed.address || seed.lat != null ? { name: seed.name ?? "", address: seed.address ?? null, lat: seed.lat ?? null, lng: seed.lng ?? null } : null,
  );
  const [checkIn, setCheckIn] = useState(seed.check_in_date ?? trip.start_date);
  const [checkInTime, setCheckInTime] = useState(timeInput(seed.check_in_time) || "15:00");
  const [checkOut, setCheckOut] = useState(seed.check_out_date ?? trip.end_date);
  const [checkOutTime, setCheckOutTime] = useState(timeInput(seed.check_out_time) || "11:00");
  const [confirmation, setConfirmation] = useState(seed.confirmation ?? "");
  const [cost, setCost] = useState(seed.cost != null ? String(seed.cost) : "");
  const [link, setLink] = useState(seed.link ?? "");
  const [notes, setNotes] = useState(seed.notes ?? "");
  const [color, setColor] = useState(seed.color ?? null);
  const [draft, setDraft] = useState(emptyDraft);
  const [saving, setSaving] = useState(false);

  const existingMedia = stay ? mediaFor("stay", stay.id) : [];
  const nights = checkIn && checkOut ? nightsBetween(checkIn, checkOut) : 0;

  async function save() {
    const finalName = name.trim() || place?.name || "";
    if (!finalName) return toast("What's the place called?", "error");
    if (!checkIn || !checkOut || checkOut < checkIn) return toast("Check-out must be on or after check-in", "error");
    const parsedCost = cost.trim() ? Number(cost.replace(/[^\d.,-]/g, "").replace(",", ".")) : null;
    if (parsedCost != null && !Number.isFinite(parsedCost)) return toast("Cost should be a number", "error");

    setSaving(true);
    const sb = createClient();
    const row = {
      trip_id: trip.id,
      name: finalName,
      address: place?.address ?? null,
      lat: place?.lat ?? null,
      lng: place?.lng ?? null,
      check_in_date: checkIn,
      check_in_time: checkInTime || null,
      check_out_date: checkOut,
      check_out_time: checkOutTime || null,
      confirmation: confirmation.trim() || null,
      cost: parsedCost,
      link: link.trim() || null,
      notes: notes.trim() || null,
      color,
    };
    try {
      const q = stay ? sb.from("stays").update(row).eq("id", stay.id) : sb.from("stays").insert(row);
      const { data, error } = await q.select().single();
      if (error) throw new Error(error.message);
      const saved = data as Stay;
      upsertStay(saved);
      if (draft.adds.length || draft.removes.length) {
        applyMedia(await commitDraft(draft, existingMedia, { userId, tripId: trip.id, stay_id: saved.id }));
      }
      toast(stay ? "Saved" : `Added 🛏️ ${saved.name}`, "success");
      onClose();
    } catch (e) {
      toast((e as Error).message, "error");
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!stay || !confirm(`Delete “${stay.name}”?`)) return;
    setSaving(true);
    const { error } = await createClient().from("stays").delete().eq("id", stay.id);
    if (error) {
      setSaving(false);
      return toast(error.message, "error");
    }
    await removeFiles(existingMedia.map((m) => m.storage_path));
    applyMedia({ added: [], removed: existingMedia.map((m) => m.id) });
    removeStay(stay.id);
    toast("Deleted");
    onClose();
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={stay ? "Edit stay" : "Add a hotel or stay"}
      width={620}
      footer={
        <>
          {stay && (
            <Button variant="danger" onClick={remove} disabled={saving}>
              <Trash2 size={14} /> Delete
            </Button>
          )}
          <div className="flex-1" />
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save} loading={saving}>
            {stay ? "Save" : "Add stay"}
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
        <Field label="Find it">
          <PlaceSearch
            value={place}
            near={{ lat: trip.lat, lng: trip.lng }}
            placeholder="Search the hotel or address…"
            onChange={(p) => {
              setPlace(p);
              if (p && !name.trim()) setName(p.name);
            }}
          />
        </Field>
        <Field label="Name">
          <input className={`${inputCls} text-base`} value={name} placeholder="e.g. Memmo Alfama" onChange={(e) => setName(e.target.value)} />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Check-in">
            <div className="flex gap-2">
              <input type="date" className={inputCls} value={checkIn} onChange={(e) => setCheckIn(e.target.value)} />
              <input type="time" className={`${inputCls} w-28`} value={checkInTime} onChange={(e) => setCheckInTime(e.target.value)} />
            </div>
          </Field>
          <Field label="Check-out" hint={nights > 0 ? `${nights} night${nights === 1 ? "" : "s"}` : undefined}>
            <div className="flex gap-2">
              <input type="date" className={inputCls} value={checkOut} min={checkIn} onChange={(e) => setCheckOut(e.target.value)} />
              <input type="time" className={`${inputCls} w-28`} value={checkOutTime} onChange={(e) => setCheckOutTime(e.target.value)} />
            </div>
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Confirmation">
            <input className={inputCls} value={confirmation} placeholder="HB-48213" onChange={(e) => setConfirmation(e.target.value)} />
          </Field>
          <Field label="Cost">
            <input inputMode="decimal" className={inputCls} value={cost} placeholder="0" onChange={(e) => setCost(e.target.value)} />
          </Field>
        </div>
        <Field label="Link">
          <input type="url" className={inputCls} value={link} placeholder="https://…" onChange={(e) => setLink(e.target.value)} />
        </Field>
        <Field label="Notes">
          <textarea className={`${inputCls} min-h-16`} value={notes} placeholder="Door code, breakfast hours…" onChange={(e) => setNotes(e.target.value)} />
        </Field>
        <Field label="Colour">
          <Swatches colors={["#81b29a", ...DAY_COLORS.slice(0, 7)]} value={color} onChange={setColor} />
        </Field>
        <Field label="Photos, videos & TikToks">
          <MediaPicker existing={existingMedia} draft={draft} onDraft={setDraft} />
        </Field>
        <button type="submit" hidden />
      </form>
    </Modal>
  );
}

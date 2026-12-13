"use client";

import { useState } from "react";
import clsx from "clsx";
import { Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ENTRY_ORDER, ENTRY_TYPES } from "@/lib/entryTypes";
import { fmtDay, timeInput } from "@/lib/dates";
import { commitDraft, removeFiles } from "@/lib/media";
import { toast } from "@/lib/toast";
import { emptyDraft, type Entry, type EntryType } from "@/lib/types";
import { Modal } from "@/components/ui/Modal";
import { Button, Field, inputCls } from "@/components/ui/controls";
import { PlaceSearch, type Place } from "@/components/ui/PlaceSearch";
import { MediaPicker } from "@/components/ui/MediaPicker";
import { usePlanner } from "./context";

const clean = (o: Record<string, string>) => Object.fromEntries(Object.entries(o).filter(([, v]) => v?.trim()).map(([k, v]) => [k, v.trim()]));

export function EntryEditor({ entry, initial, onClose }: { entry?: Entry; initial?: Partial<Entry>; onClose: () => void }) {
  const { bundle, userId, days, upsertEntry, removeEntry, applyMedia, mediaFor } = usePlanner();
  const trip = bundle.trip;
  const seed: Partial<Entry> = { ...entry, ...initial };

  const [type, setType] = useState<EntryType>(seed.type ?? "place");
  const [title, setTitle] = useState(seed.title ?? "");
  const [day, setDay] = useState(seed.day && days.includes(seed.day) ? seed.day : "");
  const [start, setStart] = useState(timeInput(seed.start_time));
  const [end, setEnd] = useState(timeInput(seed.end_time));
  const [place, setPlace] = useState<Place | null>(
    seed.location_name || seed.lat != null
      ? { name: seed.location_name ?? seed.title ?? "", address: seed.address ?? null, lat: seed.lat ?? null, lng: seed.lng ?? null }
      : null,
  );
  const [details, setDetails] = useState<Record<string, string>>(seed.details ?? {});
  const [notes, setNotes] = useState(seed.notes ?? "");
  const [cost, setCost] = useState(seed.cost != null ? String(seed.cost) : "");
  const [link, setLink] = useState(seed.link ?? "");
  const [draft, setDraft] = useState(emptyDraft);
  const [saving, setSaving] = useState(false);

  const def = ENTRY_TYPES[type];
  const existingMedia = entry ? mediaFor("entry", entry.id) : [];

  async function save() {
    const finalTitle = title.trim() || place?.name || "";
    if (!finalTitle) return toast("Give it a name first", "error");
    const parsedCost = cost.trim() ? Number(cost.replace(/[^\d.,-]/g, "").replace(",", ".")) : null;
    if (parsedCost != null && !Number.isFinite(parsedCost)) return toast("Cost should be a number", "error");

    setSaving(true);
    const sb = createClient();
    const row = {
      trip_id: trip.id,
      day: day || null,
      type,
      title: finalTitle,
      start_time: start || null,
      end_time: end || null,
      location_name: place?.name ?? null,
      address: place?.address ?? null,
      lat: place?.lat ?? null,
      lng: place?.lng ?? null,
      details: clean(details),
      notes: notes.trim() || null,
      cost: parsedCost,
      link: link.trim() || null,
    };
    try {
      const sameDay = bundle.entries.filter((e) => e.day === row.day);
      const q = entry
        ? sb.from("entries").update(row).eq("id", entry.id)
        : sb.from("entries").insert({ ...row, sort_order: Math.max(0, ...sameDay.map((e) => e.sort_order)) + 1 });
      const { data, error } = await q.select().single();
      if (error) throw new Error(error.message);
      const saved = data as Entry;
      upsertEntry(saved);
      if (draft.adds.length || draft.removes.length) {
        applyMedia(await commitDraft(draft, existingMedia, { userId, tripId: trip.id, entry_id: saved.id }));
      }
      toast(entry ? "Saved" : `Added ${def.emoji} ${saved.title}`, "success");
      onClose();
    } catch (e) {
      toast((e as Error).message, "error");
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!entry || !confirm(`Delete “${entry.title}”?`)) return;
    setSaving(true);
    const { error } = await createClient().from("entries").delete().eq("id", entry.id);
    if (error) {
      setSaving(false);
      return toast(error.message, "error");
    }
    await removeFiles(existingMedia.map((m) => m.storage_path));
    applyMedia({ added: [], removed: existingMedia.map((m) => m.id) });
    removeEntry(entry.id);
    toast("Deleted");
    onClose();
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={entry ? `Edit ${def.label.toLowerCase()}` : `Add ${def.label.toLowerCase()}`}
      width={640}
      footer={
        <>
          {entry && (
            <Button variant="danger" onClick={remove} disabled={saving}>
              <Trash2 size={14} /> Delete
            </Button>
          )}
          <div className="flex-1" />
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save} loading={saving}>
            {entry ? "Save" : "Add to trip"}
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
        <div className="flex flex-wrap gap-1.5">
          {ENTRY_ORDER.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              aria-pressed={type === t}
              className={clsx(
                "rounded-full border px-3 py-1 text-xs font-medium transition",
                type === t ? "border-transparent text-white" : "border-(--line) hover:bg-(--ink)/5",
              )}
              style={type === t ? { background: ENTRY_TYPES[t].color } : undefined}
            >
              {ENTRY_TYPES[t].emoji} {ENTRY_TYPES[t].label}
            </button>
          ))}
        </div>

        <Field label="Title">
          <input autoFocus className={`${inputCls} text-base`} value={title} placeholder={def.titlePlaceholder} onChange={(e) => setTitle(e.target.value)} />
        </Field>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-[1.4fr_1fr_1fr]">
          <Field label="Day" className="col-span-2 sm:col-span-1">
            <select className={inputCls} value={day} onChange={(e) => setDay(e.target.value)}>
              <option value="">💡 Ideas — not scheduled yet</option>
              {days.map((d, i) => (
                <option key={d} value={d}>
                  Day {i + 1} · {fmtDay(d)}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Starts">
            <input type="time" className={inputCls} value={start} onChange={(e) => setStart(e.target.value)} />
          </Field>
          <Field label="Ends">
            <input type="time" className={inputCls} value={end} onChange={(e) => setEnd(e.target.value)} />
          </Field>
        </div>

        <Field label={def.locationLabel}>
          <PlaceSearch
            value={place}
            near={{ lat: trip.lat, lng: trip.lng }}
            onChange={(p) => {
              setPlace(p);
              if (p && !title.trim()) setTitle(p.name);
            }}
          />
        </Field>

        {def.fields.length > 0 && (
          <div className="grid grid-cols-2 gap-3">
            {def.fields.map((f) => (
              <Field key={f.key} label={f.label} className={f.half ? "" : "col-span-2"}>
                <input
                  type={f.kind ?? "text"}
                  className={inputCls}
                  placeholder={f.placeholder}
                  value={details[f.key] ?? ""}
                  onChange={(e) => setDetails({ ...details, [f.key]: e.target.value })}
                />
              </Field>
            ))}
          </div>
        )}

        <Field label="Notes">
          <textarea className={`${inputCls} min-h-20`} value={notes} placeholder="Anything to remember…" onChange={(e) => setNotes(e.target.value)} />
        </Field>

        <div className="grid grid-cols-[1fr_2fr] gap-3">
          <Field label="Cost">
            <input inputMode="decimal" className={inputCls} value={cost} placeholder="0" onChange={(e) => setCost(e.target.value)} />
          </Field>
          <Field label="Link">
            <input type="url" className={inputCls} value={link} placeholder="https://…" onChange={(e) => setLink(e.target.value)} />
          </Field>
        </div>

        <Field label="Photos, videos & TikToks">
          <MediaPicker existing={existingMedia} draft={draft} onDraft={setDraft} />
        </Field>
        <button type="submit" hidden />
      </form>
    </Modal>
  );
}

import { createClient } from "./supabase/client";
import type { Media, MediaDraft } from "./types";
import { uid } from "./uid";

const BUCKET = "trip-media";

export async function uploadFile(file: File, userId: string, tripId: string) {
  const ext = (file.name.split(".").pop() ?? "").toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
  // The first folder must be the user's id: storage policies check it.
  const path = `${userId}/${tripId}/${uid()}.${ext}`;
  const sb = createClient();
  const { error } = await sb.storage.from(BUCKET).upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw new Error(error.message);
  return { url: sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl, path };
}

/** Recovers the storage path from a public URL we generated (cover photos only store the URL). */
export function storagePathFromUrl(url: string | null | undefined) {
  const marker = `/object/public/${BUCKET}/`;
  const i = url?.indexOf(marker) ?? -1;
  return url && i >= 0 ? decodeURIComponent(url.slice(i + marker.length)) : null;
}

/** Deletes every uploaded file of a trip (its storage folder). */
export async function removeTripFolder(userId: string, tripId: string) {
  const sb = createClient();
  const prefix = `${userId}/${tripId}`;
  const { data } = await sb.storage.from(BUCKET).list(prefix, { limit: 1000 });
  if (data?.length) await sb.storage.from(BUCKET).remove(data.map((f) => `${prefix}/${f.name}`));
}

export async function removeFiles(paths: (string | null | undefined)[]) {
  const list = paths.filter((p): p is string => !!p);
  if (list.length) await createClient().storage.from(BUCKET).remove(list);
}

interface Attach {
  userId: string;
  tripId: string;
  entry_id?: string | null;
  stay_id?: string | null;
  day?: string | null;
}

/** Saves an editor's pending media changes; returns the rows added and the ids removed. */
export async function commitDraft(draft: MediaDraft, existing: Media[], at: Attach): Promise<{ added: Media[]; removed: string[] }> {
  const sb = createClient();

  if (draft.removes.length) {
    const { error } = await sb.from("media").delete().in("id", draft.removes);
    if (error) throw new Error(error.message);
    await removeFiles(existing.filter((m) => draft.removes.includes(m.id)).map((m) => m.storage_path));
  }

  const rows = [];
  for (const a of draft.adds) {
    const base = {
      trip_id: at.tripId,
      entry_id: at.entry_id ?? null,
      stay_id: at.stay_id ?? null,
      day: at.day ?? null,
      caption: a.caption ?? null,
    };
    if (a.kind === "tiktok") {
      rows.push({
        ...base,
        kind: "tiktok",
        url: a.url,
        storage_path: null,
        meta: { videoId: a.videoId, ...(a.thumbnail && { thumbnail: a.thumbnail }), ...(a.title && { title: a.title }) },
      });
    } else {
      const { url, path } = await uploadFile(a.file, at.userId, at.tripId);
      rows.push({ ...base, kind: a.kind, url, storage_path: path, meta: {} });
    }
  }

  let added: Media[] = [];
  if (rows.length) {
    const { data, error } = await sb.from("media").insert(rows).select();
    if (error) throw new Error(error.message);
    added = data as Media[];
  }
  draft.adds.forEach((a) => a.kind !== "tiktok" && URL.revokeObjectURL(a.preview));
  return { added, removed: draft.removes };
}

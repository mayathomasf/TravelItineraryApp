export type EntryType = "flight" | "place" | "food" | "concert" | "activity" | "transport" | "note";

export type BackgroundKey =
  | "sand" | "blush" | "ocean" | "forest" | "sunset" | "paper" | "midnight" | "noir" | "cover";
export type DisplayFontKey = "fraunces" | "playfair" | "dmserif" | "caveat" | "grotesk" | "inter";
export type BodyFontKey = "inter" | "grotesk" | "lora";
export type CardStyle = "glass" | "solid" | "outline" | "polaroid";
export type MapStyle = "voyager" | "positron" | "dark" | "satellite" | "osm";

export interface Theme {
  accent: string;
  background: BackgroundKey;
  displayFont: DisplayFontKey;
  bodyFont: BodyFontKey;
  cardStyle: CardStyle;
  mapStyle: MapStyle;
  layout: "split" | "stacked";
  density: "cozy" | "compact";
  corners: "round" | "sharp";
  showMap: boolean;
  showRoutes: boolean;
  emoji: string;
  coverHeight: "tall" | "short";
}

export interface Trip {
  id: string;
  user_id: string;
  title: string;
  destination: string | null;
  lat: number | null;
  lng: number | null;
  start_date: string;
  end_date: string;
  cover_url: string | null;
  theme: Partial<Theme>;
  created_at: string;
}

export interface TripDay {
  trip_id: string;
  date: string;
  title: string | null;
  destination: string | null;
  emoji: string | null;
  color: string | null;
  cover_url: string | null;
  notes: string | null;
}

export interface Stay {
  id: string;
  trip_id: string;
  name: string;
  address: string | null;
  lat: number | null;
  lng: number | null;
  check_in_date: string;
  check_in_time: string | null;
  check_out_date: string;
  check_out_time: string | null;
  confirmation: string | null;
  cost: number | null;
  link: string | null;
  notes: string | null;
  color: string | null;
}

export interface Entry {
  id: string;
  trip_id: string;
  day: string | null;
  type: EntryType;
  title: string;
  start_time: string | null;
  end_time: string | null;
  location_name: string | null;
  address: string | null;
  lat: number | null;
  lng: number | null;
  details: Record<string, string>;
  notes: string | null;
  cost: number | null;
  link: string | null;
  sort_order: number;
}

export type MediaKind = "photo" | "video" | "tiktok" | "link";

export interface Media {
  id: string;
  trip_id: string;
  entry_id: string | null;
  stay_id: string | null;
  day: string | null;
  kind: MediaKind;
  url: string;
  storage_path: string | null;
  caption: string | null;
  meta: Record<string, string>;
  created_at: string;
}

export interface TripBundle {
  trip: Trip;
  days: TripDay[];
  stays: Stay[];
  entries: Entry[];
  media: Media[];
}

export interface GeoResult {
  name: string;
  address: string;
  lat: number;
  lng: number;
  category?: string;
}

/** Media chosen in an editor but not saved yet. */
export type PendingMedia =
  | { tempId: string; kind: "photo" | "video"; file: File; preview: string; caption?: string }
  | { tempId: string; kind: "tiktok"; url: string; videoId: string; thumbnail?: string; title?: string; caption?: string };

export interface MediaDraft {
  adds: PendingMedia[];
  removes: string[];
}

export const emptyDraft = (): MediaDraft => ({ adds: [], removes: [] });

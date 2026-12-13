import { BedDouble, MapPin, Music, Plane, StickyNote, Ticket, TrainFront, Utensils, type LucideIcon } from "lucide-react";
import type { EntryType } from "./types";

export interface DetailField {
  key: string;
  label: string;
  placeholder?: string;
  kind?: "text" | "date" | "time" | "url";
  half?: boolean;
}

export interface EntryTypeDef {
  label: string;
  icon: LucideIcon;
  emoji: string;
  color: string;
  titlePlaceholder: string;
  locationLabel: string;
  fields: DetailField[];
}

export const ENTRY_TYPES: Record<EntryType, EntryTypeDef> = {
  flight: {
    label: "Flight",
    icon: Plane,
    emoji: "✈️",
    color: "#3d5a80",
    titlePlaceholder: "e.g. Flight to Lisbon",
    locationLabel: "Departure airport",
    fields: [
      { key: "airline", label: "Airline", placeholder: "TAP Air Portugal", half: true },
      { key: "flight_number", label: "Flight #", placeholder: "TP202", half: true },
      { key: "from", label: "From (code)", placeholder: "JFK", half: true },
      { key: "to", label: "To (code)", placeholder: "LIS", half: true },
      { key: "arrive_date", label: "Arrival date", kind: "date", half: true },
      { key: "terminal", label: "Terminal / gate", placeholder: "T4 · B22", half: true },
      { key: "seat", label: "Seat", placeholder: "14A", half: true },
      { key: "confirmation", label: "Confirmation", placeholder: "ABC123", half: true },
    ],
  },
  place: {
    label: "Place",
    icon: MapPin,
    emoji: "📍",
    color: "#e07a5f",
    titlePlaceholder: "e.g. Miradouro da Senhora do Monte",
    locationLabel: "Where",
    fields: [{ key: "category", label: "Vibe / category", placeholder: "viewpoint, museum, beach…" }],
  },
  food: {
    label: "Food & drink",
    icon: Utensils,
    emoji: "🍜",
    color: "#f2a541",
    titlePlaceholder: "e.g. Dinner at Taberna da Rua",
    locationLabel: "Restaurant",
    fields: [
      { key: "cuisine", label: "Cuisine", placeholder: "Portuguese, natural wine…", half: true },
      { key: "reservation", label: "Reservation", placeholder: "Party of 2 · #4821", half: true },
    ],
  },
  concert: {
    label: "Concert / show",
    icon: Music,
    emoji: "🎵",
    color: "#c06c84",
    titlePlaceholder: "e.g. Rosalía — Motomami Tour",
    locationLabel: "Venue",
    fields: [
      { key: "artist", label: "Artist / show", placeholder: "Rosalía", half: true },
      { key: "doors", label: "Doors", kind: "time", half: true },
      { key: "section", label: "Section / seat", placeholder: "GA Floor", half: true },
      { key: "tickets", label: "Ticket #", placeholder: "TM-88213", half: true },
    ],
  },
  activity: {
    label: "Activity",
    icon: Ticket,
    emoji: "🎟️",
    color: "#2a9d8f",
    titlePlaceholder: "e.g. Sunset sailing in the Tagus",
    locationLabel: "Meeting point",
    fields: [
      { key: "provider", label: "Booked with", placeholder: "GetYourGuide", half: true },
      { key: "booking_ref", label: "Booking ref", placeholder: "GYG-1234", half: true },
      { key: "bring", label: "Bring / remember", placeholder: "Swimsuit, sunscreen" },
    ],
  },
  transport: {
    label: "Transport",
    icon: TrainFront,
    emoji: "🚆",
    color: "#6c5ce7",
    titlePlaceholder: "e.g. Train to Porto",
    locationLabel: "Departs from",
    fields: [
      { key: "mode", label: "Mode", placeholder: "Train, ferry, car…", half: true },
      { key: "confirmation", label: "Confirmation", placeholder: "CP-99812", half: true },
      { key: "to", label: "Arrives at", placeholder: "Porto Campanhã" },
    ],
  },
  note: {
    label: "Note",
    icon: StickyNote,
    emoji: "📝",
    color: "#8d7b68",
    titlePlaceholder: "e.g. Pack the adapter!",
    locationLabel: "Location (optional)",
    fields: [],
  },
};

export const ENTRY_ORDER: EntryType[] = ["flight", "place", "food", "concert", "activity", "transport", "note"];

export const STAY_DEF = { label: "Hotel / stay", icon: BedDouble, emoji: "🛏️", color: "#81b29a" };

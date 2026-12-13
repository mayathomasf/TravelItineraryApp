import type { CSSProperties } from "react";
import type { BackgroundKey, BodyFontKey, CardStyle, DisplayFontKey, MapStyle, Theme } from "./types";

export const DEFAULT_THEME: Theme = {
  accent: "#e07a5f",
  background: "sand",
  displayFont: "fraunces",
  bodyFont: "inter",
  cardStyle: "glass",
  mapStyle: "voyager",
  layout: "split",
  density: "cozy",
  corners: "round",
  showMap: true,
  showRoutes: true,
  emoji: "✈️",
  coverHeight: "tall",
};

export const resolveTheme = (t?: Partial<Theme> | null): Theme => ({ ...DEFAULT_THEME, ...(t ?? {}) });

interface Bg {
  label: string;
  page: string;
  ink: string;
  muted: string;
  card: string;
  solid: string;
  line: string;
  lineStrong: string;
  dark: boolean;
  swatch: string;
}

const light = { ink: "#2b2118", muted: "#7a6a58", card: "rgba(255,255,255,0.62)", solid: "#ffffff", line: "rgba(43,33,24,0.10)", lineStrong: "rgba(43,33,24,0.55)", dark: false };
const dark = { ink: "#f1eefc", muted: "#a5a8c6", card: "rgba(255,255,255,0.07)", solid: "#1d2036", line: "rgba(255,255,255,0.10)", lineStrong: "rgba(255,255,255,0.6)", dark: true };

export const BACKGROUNDS: Record<BackgroundKey, Bg> = {
  sand: { ...light, label: "Sand", page: "linear-gradient(165deg,#fbf6ee 0%,#f3e6d0 100%)", swatch: "#f3e6d0" },
  blush: { ...light, label: "Blush", page: "linear-gradient(165deg,#fdf3f5 0%,#f6d6e1 100%)", ink: "#3a1d2b", muted: "#8a6273", swatch: "#f6d6e1" },
  ocean: { ...light, label: "Ocean", page: "linear-gradient(165deg,#eef8fc 0%,#cbe5f1 100%)", ink: "#0f2b3a", muted: "#4f7286", swatch: "#cbe5f1" },
  forest: { ...light, label: "Matcha", page: "linear-gradient(165deg,#f1f5ec 0%,#d5e3cc 100%)", ink: "#1f2d1c", muted: "#5d7153", swatch: "#d5e3cc" },
  sunset: { ...light, label: "Golden hour", page: "linear-gradient(165deg,#fff3e8 0%,#ffd8c4 55%,#f6b9c9 100%)", ink: "#3b1f1a", muted: "#8a5b50", swatch: "#ffcdbb" },
  paper: { ...light, label: "Paper", page: "radial-gradient(rgba(0,0,0,0.07) 1px, transparent 1px) 0 0/18px 18px, #faf8f3", card: "rgba(255,255,255,0.85)", swatch: "#faf8f3" },
  midnight: { ...dark, label: "Midnight", page: "linear-gradient(165deg,#0f1222 0%,#1c2140 100%)", swatch: "#1c2140" },
  noir: { ...dark, label: "Noir", page: "linear-gradient(165deg,#0e0e0e 0%,#1d1b19 100%)", ink: "#f4f1ea", muted: "#a9a39a", solid: "#201e1b", swatch: "#1d1b19" },
  cover: { ...light, label: "From cover photo", page: "#f7f1e8", card: "rgba(255,255,255,0.7)", swatch: "linear-gradient(135deg,#d9a7c7,#fffcdc)" },
};

export const DISPLAY_FONTS: Record<DisplayFontKey, { label: string; css: string }> = {
  fraunces: { label: "Fraunces", css: "var(--font-fraunces)" },
  playfair: { label: "Playfair", css: "var(--font-playfair)" },
  dmserif: { label: "DM Serif", css: "var(--font-dmserif)" },
  caveat: { label: "Handwritten", css: "var(--font-caveat)" },
  grotesk: { label: "Grotesk", css: "var(--font-grotesk)" },
  inter: { label: "Clean", css: "var(--font-inter)" },
};

export const BODY_FONTS: Record<BodyFontKey, { label: string; css: string }> = {
  inter: { label: "Inter", css: "var(--font-inter)" },
  grotesk: { label: "Grotesk", css: "var(--font-grotesk)" },
  lora: { label: "Lora", css: "var(--font-lora)" },
};

export const CARD_STYLES: Record<CardStyle, string> = {
  glass: "Glass",
  solid: "Solid",
  outline: "Outline",
  polaroid: "Polaroid",
};

export const MAP_STYLES: Record<MapStyle, { label: string; url: string; attribution: string }> = {
  voyager: {
    label: "Voyager",
    url: "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>',
  },
  positron: {
    label: "Minimal",
    url: "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>',
  },
  dark: {
    label: "Night",
    url: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>',
  },
  satellite: {
    label: "Satellite",
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attribution: "Tiles &copy; Esri",
  },
  osm: {
    label: "Classic",
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  },
};

export const ACCENTS = ["#e07a5f", "#c06c84", "#f2a541", "#81b29a", "#2a9d8f", "#3d5a80", "#6c5ce7", "#1f1b16"];

export const DAY_COLORS = ["#e07a5f", "#3d5a80", "#81b29a", "#f2a541", "#c06c84", "#2a9d8f", "#6c5ce7", "#b5838d", "#588157", "#e76f51"];

export const STICKERS = ["✈️", "🌴", "🏝️", "🗼", "🏔️", "🌸", "🍝", "🎶", "🌊", "🏙️", "🍣", "🥐", "🎡", "🌵", "❄️", "🌙", "💃", "🛶"];

export function themeVars(theme: Theme): CSSProperties {
  const bg = BACKGROUNDS[theme.background] ?? BACKGROUNDS.sand;
  return {
    "--accent": theme.accent,
    "--page": bg.page,
    "--ink": bg.ink,
    "--muted": bg.muted,
    "--card": bg.card,
    "--solid": bg.solid,
    "--line": bg.line,
    "--line-strong": bg.lineStrong,
    "--font-display": DISPLAY_FONTS[theme.displayFont]?.css ?? DISPLAY_FONTS.fraunces.css,
    "--font-body": BODY_FONTS[theme.bodyFont]?.css ?? BODY_FONTS.inter.css,
    "--radius": theme.corners === "sharp" ? "6px" : "22px",
    "--radius-sm": theme.corners === "sharp" ? "4px" : "14px",
    colorScheme: bg.dark ? "dark" : "light",
  } as CSSProperties;
}

export function cardClass(theme: Theme) {
  switch (theme.cardStyle) {
    case "solid":
      return "bg-[var(--solid)] border border-[var(--line)] shadow-sm";
    case "outline":
      return "bg-transparent border-[1.5px] border-[var(--line-strong)]";
    case "polaroid":
      return "bg-[var(--solid)] border border-[var(--line)] shadow-[0_12px_28px_-10px_rgba(0,0,0,0.25)]";
    default:
      return "bg-[var(--card)] backdrop-blur-md border border-[var(--line)] shadow-[0_8px_30px_-12px_rgba(0,0,0,0.12)]";
  }
}

"use client";

import type { ReactNode } from "react";
import clsx from "clsx";
import { X } from "lucide-react";
import { ACCENTS, BACKGROUNDS, BODY_FONTS, CARD_STYLES, DISPLAY_FONTS, MAP_STYLES, STICKERS } from "@/lib/themes";
import type { BackgroundKey, BodyFontKey, CardStyle, DisplayFontKey, MapStyle } from "@/lib/types";
import { Segmented, StickerPicker, Swatches, Toggle } from "@/components/ui/controls";
import { usePlanner } from "./context";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2.5 border-b border-(--line) py-4 last:border-0">
      <h3 className="text-[11px] font-semibold tracking-wider text-(--muted) uppercase">{title}</h3>
      {children}
    </section>
  );
}

/** Live theme editor: every change previews instantly and saves in the background. */
export function ThemePanel({ onClose }: { onClose: () => void }) {
  const { theme, setTheme, bundle } = usePlanner();

  return (
    <aside
      className="animate-rise fixed top-0 right-0 bottom-0 z-[1500] flex w-full max-w-[360px] flex-col border-l border-(--line) bg-(--solid) text-(--ink) shadow-2xl"
      aria-label="Customize trip"
    >
      <div className="flex items-center justify-between border-b border-(--line) px-5 py-4">
        <div>
          <h2 className="font-display text-xl">Make it yours</h2>
          <p className="text-xs text-(--muted)">Changes save automatically</p>
        </div>
        <button onClick={onClose} aria-label="Close" className="rounded-full p-1.5 text-(--muted) hover:bg-(--ink)/5">
          <X size={18} />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-5">
        <Section title="Accent">
          <div className="flex items-center gap-3">
            <Swatches colors={ACCENTS} value={theme.accent} onChange={(accent) => setTheme({ accent })} />
            <label className="relative h-7 w-7 cursor-pointer overflow-hidden rounded-full border-2 border-dashed border-(--line-strong)" title="Custom colour">
              <input type="color" value={theme.accent} onChange={(e) => setTheme({ accent: e.target.value })} className="absolute inset-0 cursor-pointer opacity-0" />
              <span className="grid h-full place-items-center text-xs">+</span>
            </label>
          </div>
        </Section>

        <Section title="Background">
          <div className="grid grid-cols-3 gap-2">
            {(Object.keys(BACKGROUNDS) as BackgroundKey[]).map((k) => {
              const bg = BACKGROUNDS[k];
              const disabled = k === "cover" && !bundle.trip.cover_url;
              return (
                <button
                  key={k}
                  type="button"
                  disabled={disabled}
                  title={disabled ? "Add a cover photo in trip settings first" : undefined}
                  onClick={() => setTheme({ background: k })}
                  aria-pressed={theme.background === k}
                  className={clsx(
                    "overflow-hidden rounded-xl border-2 text-left text-[11px] transition disabled:opacity-40",
                    theme.background === k ? "border-(--accent)" : "border-(--line)",
                  )}
                >
                  <span className="block h-10" style={{ background: k === "cover" && bundle.trip.cover_url ? `url(${bundle.trip.cover_url}) center/cover` : bg.swatch }} />
                  <span className="block px-2 py-1">{bg.label}</span>
                </button>
              );
            })}
          </div>
        </Section>

        <Section title="Headline font">
          <div className="grid grid-cols-3 gap-2">
            {(Object.keys(DISPLAY_FONTS) as DisplayFontKey[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setTheme({ displayFont: k })}
                aria-pressed={theme.displayFont === k}
                className={clsx("rounded-xl border-2 px-2 py-2 text-center transition", theme.displayFont === k ? "border-(--accent)" : "border-(--line)")}
              >
                <span className="block text-2xl leading-tight" style={{ fontFamily: DISPLAY_FONTS[k].css }}>
                  Aa
                </span>
                <span className="block text-[10px] text-(--muted)">{DISPLAY_FONTS[k].label}</span>
              </button>
            ))}
          </div>
        </Section>

        <Section title="Body font">
          <Segmented<BodyFontKey>
            value={theme.bodyFont}
            onChange={(bodyFont) => setTheme({ bodyFont })}
            options={(Object.keys(BODY_FONTS) as BodyFontKey[]).map((k) => ({
              value: k,
              label: <span style={{ fontFamily: BODY_FONTS[k].css }}>{BODY_FONTS[k].label}</span>,
            }))}
          />
        </Section>

        <Section title="Cards">
          <Segmented<CardStyle>
            value={theme.cardStyle}
            onChange={(cardStyle) => setTheme({ cardStyle })}
            options={(Object.keys(CARD_STYLES) as CardStyle[]).map((k) => ({ value: k, label: CARD_STYLES[k] }))}
          />
          <div className="flex flex-wrap gap-2">
            <Segmented value={theme.density} onChange={(density) => setTheme({ density })} options={[{ value: "cozy", label: "Cozy" }, { value: "compact", label: "Compact" }]} />
            <Segmented value={theme.corners} onChange={(corners) => setTheme({ corners })} options={[{ value: "round", label: "Round" }, { value: "sharp", label: "Sharp" }]} />
          </div>
        </Section>

        <Section title="Layout">
          <Segmented
            value={theme.layout}
            onChange={(layout) => setTheme({ layout })}
            options={[
              { value: "split", label: "Side-by-side map" },
              { value: "stacked", label: "Map on top" },
            ]}
          />
          <Segmented value={theme.coverHeight} onChange={(coverHeight) => setTheme({ coverHeight })} options={[{ value: "tall", label: "Tall cover" }, { value: "short", label: "Short cover" }]} />
        </Section>

        <Section title="Map">
          <Toggle label="Show the map" checked={theme.showMap} onChange={(showMap) => setTheme({ showMap })} />
          <Toggle label="Draw each day's route" checked={theme.showRoutes} onChange={(showRoutes) => setTheme({ showRoutes })} />
          <Segmented<MapStyle>
            value={theme.mapStyle}
            onChange={(mapStyle) => setTheme({ mapStyle })}
            options={(Object.keys(MAP_STYLES) as MapStyle[]).map((k) => ({ value: k, label: MAP_STYLES[k].label }))}
          />
        </Section>

        <Section title="Trip sticker">
          <StickerPicker options={STICKERS} value={theme.emoji} onChange={(emoji) => setTheme({ emoji })} />
        </Section>
      </div>
    </aside>
  );
}

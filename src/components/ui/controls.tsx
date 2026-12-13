"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import clsx from "clsx";
import { LoaderCircle } from "lucide-react";

export const inputCls =
  "w-full rounded-(--radius-sm) border border-(--line) bg-(--ink)/[0.03] px-3 py-2 text-sm text-(--ink) outline-none placeholder:text-(--muted)/70 focus:border-(--accent) focus:ring-2 focus:ring-(--accent)/20";

type Variant = "primary" | "soft" | "ghost" | "danger";

export function Button({
  variant = "primary",
  size = "md",
  loading,
  className,
  children,
  disabled,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: "sm" | "md"; loading?: boolean }) {
  return (
    <button
      {...props}
      disabled={disabled || loading}
      className={clsx(
        "inline-flex items-center justify-center gap-1.5 rounded-full font-medium transition disabled:opacity-50",
        size === "sm" ? "px-3 py-1.5 text-xs" : "px-4 py-2 text-sm",
        variant === "primary" && "bg-(--accent) text-white shadow-sm hover:brightness-95",
        variant === "soft" && "bg-(--ink)/[0.06] text-(--ink) hover:bg-(--ink)/10",
        variant === "ghost" && "text-(--ink) hover:bg-(--ink)/[0.06]",
        variant === "danger" && "text-red-600 hover:bg-red-600/10",
        className,
      )}
    >
      {loading && <LoaderCircle size={14} className="animate-spin" />}
      {children}
    </button>
  );
}

export function Field({ label, children, className, hint }: { label: string; children: ReactNode; className?: string; hint?: string }) {
  return (
    <label className={clsx("block", className)}>
      <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-(--muted)">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-(--muted)">{hint}</span>}
    </label>
  );
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: ReactNode }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="inline-flex flex-wrap gap-1 rounded-full bg-(--ink)/[0.05] p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          aria-pressed={value === o.value}
          className={clsx(
            "rounded-full px-3 py-1 text-xs font-medium transition",
            value === o.value ? "bg-(--solid) text-(--ink) shadow-sm" : "text-(--muted) hover:text-(--ink)",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-3 py-1 text-sm"
    >
      <span>{label}</span>
      <span className={clsx("relative h-5 w-9 rounded-full transition", checked ? "bg-(--accent)" : "bg-(--ink)/15")}>
        <span
          className={clsx("absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all", checked ? "left-[18px]" : "left-0.5")}
        />
      </span>
    </button>
  );
}

export function Swatches({ colors, value, onChange }: { colors: string[]; value: string | null; onChange: (c: string) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {colors.map((c) => (
        <button
          key={c}
          type="button"
          aria-label={`Colour ${c}`}
          aria-pressed={value === c}
          onClick={() => onChange(c)}
          className={clsx("h-7 w-7 rounded-full border-2 transition", value === c ? "scale-110 border-(--ink)" : "border-white/70")}
          style={{ background: c }}
        />
      ))}
    </div>
  );
}

export function StickerPicker({ options, value, onChange }: { options: string[]; value: string | null; onChange: (s: string) => void }) {
  return (
    <div className="flex flex-wrap gap-1">
      {options.map((s) => (
        <button
          key={s}
          type="button"
          onClick={() => onChange(s)}
          aria-pressed={value === s}
          className={clsx("grid h-9 w-9 place-items-center rounded-xl text-lg transition", value === s ? "bg-(--accent)/20 ring-2 ring-(--accent)" : "hover:bg-(--ink)/5")}
        >
          {s}
        </button>
      ))}
    </div>
  );
}

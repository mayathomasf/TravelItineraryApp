"use client";

import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

/**
 * Portals into the page's `.themed` root, so it keeps the trip's theme CSS variables
 * and escapes cards whose backdrop-filter would otherwise trap `position: fixed`.
 */
export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  width = 560,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  width?: number;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  const root = document.querySelector<HTMLElement>(".themed") ?? document.body;
  return createPortal(
    <div
      onClick={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[2000] flex items-end justify-center bg-black/40 backdrop-blur-[2px] sm:items-center sm:p-6"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="animate-rise flex max-h-[94vh] w-full flex-col rounded-t-(--radius) bg-(--solid) text-(--ink) shadow-2xl sm:rounded-(--radius)"
        style={{ maxWidth: width, fontFamily: "var(--font-body), system-ui, sans-serif" }}
      >
        <div className="flex items-center justify-between gap-4 border-b border-(--line) px-5 py-4">
          <h2 className="font-display text-xl">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="rounded-full p-1.5 text-(--muted) hover:bg-(--ink)/5">
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="flex items-center gap-2 border-t border-(--line) px-5 py-3">{footer}</div>}
      </div>
    </div>,
    root,
  );
}

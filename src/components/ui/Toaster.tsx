"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";
import { onToast, type ToastMsg } from "@/lib/toast";

export function Toaster() {
  const [items, setItems] = useState<ToastMsg[]>([]);

  useEffect(
    () =>
      onToast((t) => {
        setItems((s) => [...s, t]);
        setTimeout(() => setItems((s) => s.filter((x) => x.id !== t.id)), 4000);
      }),
    [],
  );

  return (
    <div className="pointer-events-none fixed bottom-6 left-1/2 z-[3000] flex -translate-x-1/2 flex-col items-center gap-2">
      {items.map((t) => (
        <div
          key={t.id}
          role={t.kind === "error" ? "alert" : "status"}
          className={clsx(
            "animate-rise pointer-events-auto rounded-full px-4 py-2 text-sm font-medium shadow-lg",
            t.kind === "error" && "bg-red-600 text-white",
            t.kind === "success" && "bg-emerald-700 text-white",
            t.kind === "info" && "bg-[#2b2118] text-white",
          )}
        >
          {t.text}
        </div>
      ))}
    </div>
  );
}

"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { parseEmail } from "@/lib/emailParse";
import { toast } from "@/lib/toast";
import type { Entry } from "@/lib/types";
import { Modal } from "@/components/ui/Modal";
import { Button, inputCls } from "@/components/ui/controls";
import { usePlanner } from "./context";

/** Paste a confirmation email; we pre-fill the right editor for the person to check. */
export function PasteEmail({ onClose }: { onClose: () => void }) {
  const { days, open } = usePlanner();
  const [text, setText] = useState("");

  function read() {
    if (text.trim().length < 20) return toast("Paste the whole email text", "error");
    const p = parseEmail(text);
    const inTrip = (d?: string) => (d && days.includes(d) ? d : null);

    if (p.kind === "stay") {
      open({
        kind: "stay",
        initial: {
          name: p.hotelName ?? p.title,
          ...(p.checkIn && { check_in_date: p.checkIn }),
          ...(p.checkOut && { check_out_date: p.checkOut }),
          confirmation: p.confirmation ?? null,
          cost: p.cost ?? null,
          link: p.link ?? null,
        },
      });
    } else {
      const details: Record<string, string> = {};
      if (p.kind === "flight") {
        Object.assign(details, {
          ...(p.airline && { airline: p.airline }),
          ...(p.flightNumber && { flight_number: p.flightNumber }),
          ...(p.from && { from: p.from }),
          ...(p.to && { to: p.to }),
          ...(p.confirmation && { confirmation: p.confirmation }),
          ...(p.dates[1] && p.dates[1] !== p.dates[0] && { arrive_date: p.dates[1] }),
        });
      } else if (p.kind === "concert" && p.confirmation) details.tickets = p.confirmation;
      else if (p.confirmation) details.booking_ref = p.confirmation;

      const initial: Partial<Entry> = {
        type: p.kind,
        title: p.title,
        day: inTrip(p.dates[0]),
        start_time: p.times[0] ?? null,
        end_time: p.kind === "flight" ? (p.times[1] ?? null) : null,
        location_name: p.kind === "concert" ? (p.venue ?? null) : p.kind === "flight" ? (p.from ?? null) : null,
        details,
        cost: p.cost ?? null,
        link: p.link ?? null,
      };
      open({ kind: "entry", initial });
      if (p.dates[0] && !initial.day) toast("That date is outside this trip — saved to Ideas unless you pick a day");
    }
    toast("Pre-filled from your email — give it a quick check", "success");
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Add from a confirmation email"
      width={620}
      footer={
        <>
          <p className="flex-1 text-xs text-(--muted)">Read on your device — nothing is sent anywhere.</p>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={read}>
            <Sparkles size={14} /> Read it
          </Button>
        </>
      }
    >
      <p className="mb-3 text-sm text-(--muted)">
        Paste a flight, hotel, concert or booking confirmation. We&apos;ll pull out dates, times, confirmation numbers and prices.
      </p>
      <textarea
        autoFocus
        className={`${inputCls} min-h-64 font-mono text-xs`}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={"Your flight is confirmed!\nTAP Air Portugal TP202  JFK → LIS\nDeparture: Mar 14, 2027 at 7:45 PM\nConfirmation code: XK8P2Q"}
      />
    </Modal>
  );
}

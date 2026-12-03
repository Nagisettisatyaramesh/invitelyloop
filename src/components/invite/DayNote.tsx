"use client";
import { useEffect, useState } from "react";
import { fill } from "@/lib/i18n";

type Labels = { dayNoteLabel: string; opensOn: string; daysToGo: string; tapToOpen: string; previewOpens: string };

// The start of the event's day in its own timezone, so "opens on 28 February" means midnight there.
function dayStart(iso: string, tz: string) {
  const at = new Date(iso);
  if (Number.isNaN(at.getTime())) return NaN;
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).formatToParts(at).map((p) => [p.type, p.value]));
  return at.getTime() - ((+parts.hour * 60 + +parts.minute) * 60 + +parts.second) * 1000;
}

// A sealed note from the hosts. Before the day it stays closed, and a tap only says how long is
// left; on the day guests open it. Previews (template gallery, editor) can open it at any time.
export function DayNote({ note, signature, dateTime, tz, dateLabel, art, preview, labels }: {
  note: string;
  signature: string;
  dateTime: string;
  tz: string;
  dateLabel: string;
  art: string;
  preview: boolean;
  labels: Labels;
}) {
  const opensAt = dayStart(dateTime, tz);
  const [now, setNow] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const [nudge, setNudge] = useState(0);
  useEffect(() => setNow(Date.now()), []);

  const locked = now === null || (Number.isFinite(opensAt) && now < opensAt);
  const days = now === null || !Number.isFinite(opensAt) ? 0 : Math.max(1, Math.ceil((opensAt - now) / 86_400_000));
  const tap = () => {
    if (open) return;
    if (locked && !preview) {
      setNudge((n) => n + 1);
      return;
    }
    setOpen(true);
  };

  return (
    <div className="day-note" data-state={open ? "open" : locked ? "locked" : "ready"}>
      <p className="label day-note-label">{labels.dayNoteLabel}</p>
      {!open ? (
        <button type="button" className="day-note-envelope" onClick={tap} key={nudge} data-nudge={nudge > 0 || undefined} aria-label={locked && !preview ? fill(labels.opensOn, { date: dateLabel }) : labels.tapToOpen}>
          <img src={art} alt="" width={900} height={592} loading="lazy" decoding="async" />
          <span className="day-note-hint">{locked ? fill(labels.opensOn, { date: dateLabel }) : labels.tapToOpen}</span>
        </button>
      ) : (
        <div className="day-note-letter">
          <p className="day-note-text">{note}</p>
          {signature && <p className="day-note-sign">{signature}</p>}
          {preview && locked && <p className="day-note-preview">{fill(labels.previewOpens, { date: dateLabel })}</p>}
        </div>
      )}
      <p className="day-note-status" aria-live="polite">{nudge > 0 && locked && !open ? fill(labels.daysToGo, { n: String(days) }) : ""}</p>
    </div>
  );
}

"use client";

import { useRef } from "react";
import { CalendarDays } from "lucide-react";
import styles from "@/app/templates/studio.module.css";

// A date and time field that reads like an invitation ("Sun, 28 Feb 2027 · 10:30 am")
// instead of the browser's mm/dd/yyyy. The browser's own picker still does the choosing: its
// input lies invisibly over the field, so a tap opens the native calendar and clock on phones.
export function DateTimeField({ id, value, onChange, placeholder = "Choose a date and time" }: {
  id?: string; value: string; onChange: (value: string) => void; placeholder?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const when = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value) ? new Date(value) : null;
  const text = when && Number.isFinite(when.getTime())
    ? `${when.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" })} · ${when.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true })}`
    : placeholder;
  return (
    <span className={styles.dateField}>
      <span className={styles.dateText} data-empty={!when || undefined} aria-hidden="true">{text}</span>
      <CalendarDays size={17} aria-hidden="true" />
      <input ref={input} id={id} type="datetime-local" className={styles.dateNative} value={value}
        onChange={(event) => onChange(event.target.value)}
        onClick={(event) => { try { event.currentTarget.showPicker(); } catch { /* the browser opens its own */ } }} />
    </span>
  );
}

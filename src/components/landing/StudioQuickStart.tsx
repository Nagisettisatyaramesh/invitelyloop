"use client";

import { Plus, X } from "lucide-react";
import { quickFunctions, type QuickFunction } from "@/lib/template-draft";
import type { InviteConfig } from "@/lib/types";
import shared from "@/app/landing.module.css";
import styles from "@/app/templates/studio.module.css";
import { DateTimeField } from "./DateTimeField";

export function StudioQuickStart({ sample, twoNames, draft, update, onDetails }: {
  sample: InviteConfig; twoNames: boolean; draft: Record<string, string>;
  update: (key: string, value: string) => void; onDetails: () => void;
}) {
  const surprise = sample.extras.birthdaySurprise;
  const functions = quickFunctions(draft.functions);
  const editFunction = (index: number, values: Partial<QuickFunction>) =>
    update("functions", JSON.stringify(functions.map((item, i) => i === index ? { ...item, ...values } : item)));
  return <div className={styles.controls}>
    <h2 className={styles.quickHeading}>{surprise ? "Make it personal" : "Your invitation starts here"}</h2>
    <div className={styles.fieldGrid}>
      <label className="field">{surprise ? "Recipient’s name" : twoNames ? "First name" : "Name or event title"}
        <input autoComplete="off" maxLength={80} value={draft.name1 ?? ""} placeholder={sample.hosts.name1}
          onChange={event => update("name1", event.target.value)} />
      </label>
      {twoNames && <label className="field">Second name
        <input autoComplete="off" maxLength={80} value={draft.name2 ?? ""} placeholder={sample.hosts.name2}
          onChange={event => update("name2", event.target.value)} />
      </label>}
      <label className="field">{surprise ? "Birthday date and time" : "Date and time"}
        <DateTimeField value={draft.dateTime ?? ""} onChange={value => update("dateTime", value)} />
      </label>
      {!surprise && <label className="field">Venue
        <input maxLength={160} value={draft.venue ?? ""} placeholder={sample.venue.name} onChange={event => update("venue", event.target.value)} />
      </label>}
    </div>
    {surprise ? <>
      <label className="field">Your letter
        <textarea rows={6} maxLength={1500} value={draft.story ?? ""} placeholder={sample.story} onChange={event => update("story", event.target.value)} />
      </label>
      <label className="field">Open it at a specific time
        <DateTimeField value={draft.unlockAt ?? ""} onChange={value => update("unlockAt", value)} />
      </label>
      <label className={styles.checkbox}><input type="checkbox" checked={draft.surpriseMusic !== "no"} onChange={event => update("surpriseMusic", event.target.checked ? "yes" : "no")} /> Include opening music</label>
    </> : <fieldset className={styles.quickFunctions}>
      <legend>Add functions</legend>
      <p style={{ fontSize: ".85rem", color: "var(--ink-2)", margin: "0 0 4px" }}>
        {functions.some((f) => f.title.trim())
          ? "Only the functions you add here are shown on your invitation."
          : "Add your own functions (Haldi, Mehendi, Reception…). Once you add one, only yours are shown instead of the sample ones."}
      </p>
      {functions.map((item, index) => <div key={item.id} className={styles.quickFunction}>
        <button type="button" className={styles.removeFunction} aria-label={`Remove function ${index + 1}`} onClick={() => update("functions", JSON.stringify(functions.filter((_, i) => i !== index)))}><X size={17} /></button>
        <label className="field">Function name<input maxLength={120} value={item.title} onChange={event => editFunction(index, { title: event.target.value })} /></label>
        <label className="field">Function date and time<DateTimeField value={item.time} onChange={value => editFunction(index, { time: value })} /></label>
        <label className="field">Function venue<input maxLength={160} value={item.venue} onChange={event => editFunction(index, { venue: event.target.value })} /></label>
      </div>)}
      {functions.length < 10 && <button type="button" className={shared.secondary}
        onClick={() => update("functions", JSON.stringify([...functions, { id: crypto.randomUUID(), title: "", time: "", venue: "" }]))}>
        <Plus size={17} /> Add a function
      </button>}
    </fieldset>}
    <button type="button" className={shared.primary} onClick={onDetails}>More details</button>
  </div>;
}

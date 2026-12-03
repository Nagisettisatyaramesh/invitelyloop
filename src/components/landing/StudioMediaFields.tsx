"use client";

import { Music, Plus, Trash2, Users, Youtube } from "lucide-react";
import { familyLines, type FamilyLine } from "@/lib/template-draft";
import { readYouTube } from "@/lib/youtube";
import type { InviteConfig } from "@/lib/types";
import styles from "@/app/templates/studio.module.css";

// The studio's family names, music and video fields. Everything is kept in the draft as text
// (families as JSON), like the rest of the studio's edits.
type Props = {
  sample: InviteConfig;
  config: InviteConfig;
  draft: Record<string, string>;
  update: (key: string, value: string) => void;
};

export function StudioFamilyFields({ sample, draft, update }: Props) {
  // Until the host edits them, the design's own lines (with its sample names as hints).
  const saved = familyLines(draft.families);
  const lines: FamilyLine[] = saved ?? sample.credits.map((credit) => ({ label: credit.label, value: "" }));
  const hint = (index: number) => (saved ? "" : sample.credits[index]?.value) || "Names";
  const save = (next: FamilyLine[]) => update("families", JSON.stringify(next));
  const set = (index: number, part: keyof FamilyLine, value: string) => save(lines.map((line, i) => (i === index ? { ...line, [part]: value } : line)));

  return (
    <fieldset className="grid gap-3">
      <legend className="flex items-center gap-2"><Users size={17} aria-hidden="true" /> Family names</legend>
      <p>The families inviting your guests, as they appear on the invitation. Leave a line empty to hide it.</p>
      {lines.map((line, index) => (
        <div key={index} className={styles.familyRow}>
          <label className="field" htmlFor={`studio-family-label-${index}`}>
            Title
            <input id={`studio-family-label-${index}`} value={line.label} maxLength={60} placeholder="Bride’s family"
              onChange={(event) => set(index, "label", event.target.value)} />
          </label>
          <label className="field" htmlFor={`studio-family-${index}`}>
            Names
            <input id={`studio-family-${index}`} value={line.value} maxLength={160} placeholder={hint(index)}
              onChange={(event) => set(index, "value", event.target.value)} />
          </label>
          <button type="button" className={styles.removeFamily} aria-label={`Remove ${line.label || "this line"}`}
            onClick={() => save(lines.filter((_, i) => i !== index))}>
            <Trash2 size={16} aria-hidden="true" />
          </button>
        </div>
      ))}
      {lines.length < 8 && (
        <button type="button" className={styles.addFamily} onClick={() => save([...lines, { label: "", value: "" }])}>
          <Plus size={16} aria-hidden="true" /> Add a family line
        </button>
      )}
    </fieldset>
  );
}

export function StudioMusicFields({ config, draft, update }: Props) {
  const choice = draft.music ?? (config.music.source === "youtube" ? "youtube" : config.music.source === "none" ? "none" : "synth");
  const link = draft.musicUrl ?? "";
  const bad = choice === "youtube" && link.trim() !== "" && !readYouTube(link);
  return (
    <fieldset className="grid gap-3">
      <legend className="flex items-center gap-2"><Music size={17} aria-hidden="true" /> Music</legend>
      <p>Plays when guests open the invitation. They can pause it any time.</p>
      <div className={styles.pills} role="group" aria-label="Music">
        {([["synth", "Soft instrumental"], ["youtube", "A song from YouTube"], ["none", "No music"]] as const).map(([value, label]) => (
          <button type="button" key={value} aria-pressed={choice === value} onClick={() => update("music", value)}>{label}</button>
        ))}
      </div>
      {choice === "youtube" && (
        <label className="field" htmlFor="studio-musicUrl">
          YouTube link of the song
          <input id="studio-musicUrl" type="url" inputMode="url" autoComplete="off" spellCheck={false} maxLength={500}
            placeholder="https://www.youtube.com/watch?v=…" aria-invalid={bad} value={link}
            onChange={(event) => update("musicUrl", event.target.value)} />
          {bad
            ? <p role="alert">That does not look like a YouTube video link. Copy it from the Share button on YouTube.</p>
            : <p>Add <code>&amp;t=45</code> to the link to start 45 seconds in. Only the sound plays; the video stays hidden.</p>}
        </label>
      )}
    </fieldset>
  );
}

export function StudioVideoFields({ draft, update }: Props) {
  const link = draft.videoUrl ?? "";
  const bad = link.trim() !== "" && !readYouTube(link);
  return (
    <fieldset className="grid gap-3">
      <legend className="flex items-center gap-2"><Youtube size={17} aria-hidden="true" /> Video</legend>
      <p>Show a YouTube video on your invitation: your pre-wedding shoot, a save-the-date film, anything you like.</p>
      <label className="field" htmlFor="studio-videoUrl">
        YouTube link
        <input id="studio-videoUrl" type="url" inputMode="url" autoComplete="off" spellCheck={false} maxLength={500}
          placeholder="https://youtu.be/…" aria-invalid={bad} value={link} onChange={(event) => update("videoUrl", event.target.value)} />
        {bad && <p role="alert">That does not look like a YouTube video link. Copy it from the Share button on YouTube.</p>}
      </label>
      {link.trim() !== "" && !bad && (
        <label className="field" htmlFor="studio-videoTitle">
          Title above the video
          <input id="studio-videoTitle" maxLength={120} placeholder="Watch our video" value={draft.videoTitle ?? ""}
            onChange={(event) => update("videoTitle", event.target.value)} />
        </label>
      )}
    </fieldset>
  );
}

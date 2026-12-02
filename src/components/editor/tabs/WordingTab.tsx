"use client";
import { FEATURES } from "@/lib/features";
import { LANGUAGES, labelsFor, type Labels } from "@/lib/i18n";
import { Field, LABEL_NAMES } from "../shared";
import type { EditorCtx } from "../shared";

// Phrases that only appear in guest replies (the RSVP form, passes, the wish book).
const REPLY_LABELS = new Set<string>([
  "rsvp", "rsvpTitle", "rsvpTicketTitle", "rsvpNote", "rsvpTicketNote", "willYouJoin", "accept", "decline", "company", "email",
  "howMany", "whichDays", "anythingElse", "anythingElsePlaceholder", "sendReply", "confirmTicket", "sending", "sendWhatsApp",
  "orWhatsApp", "orEmail", "replyBy", "thanksYes", "thanksNo", "admitOne", "showAtDoor", "checkedIn", "backToInvite",
  "yourName", "wishLabel", "sendWish", "wishThanks", "wishHeading", "blessings", "blessingsNote", "blessingsShort",
]);

export default function WordingTab({ config, patch }: EditorCtx) {
  return (
    <>
      <p className="text-sm" style={{ color: "var(--ink-2)" }}>
        Every fixed phrase on the invitation. Write them in any language. Words in curly braces are filled in automatically.
      </p>
      <button type="button" className="btn-secondary w-fit" onClick={() => patch((c) => ({ ...c, labels: labelsFor(c.event.language) }))}>
        Reset to {LANGUAGES.find((l) => l.code === config.event.language)?.label ?? "defaults"}
      </button>
      {(Object.keys(LABEL_NAMES) as (keyof Labels)[]).filter((k) => FEATURES.replies || !REPLY_LABELS.has(k)).map((k) => (
        <Field key={k} label={LABEL_NAMES[k] ?? k}>
          <input value={config.labels[k]} onChange={(e) => patch((c) => ({ ...c, labels: { ...c.labels, [k]: e.target.value } }))} />
        </Field>
      ))}
    </>
  );
}

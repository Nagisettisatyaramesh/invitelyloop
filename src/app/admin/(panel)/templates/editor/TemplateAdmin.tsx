"use client";
import { useMemo, useState, useTransition } from "react";
import Link from "@/components/Link";
import { ArrowLeft, Plus, Trash2, Upload } from "lucide-react";
import { Invitation } from "@/components/invite/Invitation";
import { sampleFromTemplate, type Template } from "@/lib/templates";
import { BACKGROUNDS, DATE_STYLES, OPENINGS, ORNAMENTS, TEMPLATE_GROUPS, TEMPLATE_KEY_RE, WATERCOLORS, parseTemplate, sampleDateFromNow } from "@/lib/template-schema";
import { PRESETS } from "@/lib/themes";
import { LANGUAGES } from "@/lib/languages";
import { MANDAPAM_ARTWORK_LABELS } from "@/lib/mandapam-artwork";
import { EVENT_TYPES, type EventType } from "@/lib/types";
import { slugify } from "@/lib/format";
import { deleteTemplate, saveTemplate } from "@/app/admin/actions";

export type StoredTemplate = { key: string; data: Record<string, unknown>; status: "live" | "hidden" | "draft"; baseKey: string | null };

type Draft = Omit<Template, "key">;

const GROUP_LABELS: Record<(typeof TEMPLATE_GROUPS)[number], string> = {
  wedding: "Weddings",
  engagement: "Weddings (engagement)",
  birthday: "Birthdays",
  corporate: "Corporate",
  housewarming: "Other celebrations (housewarming)",
  celebration: "Other celebrations",
};
const OPENING_LABELS: Record<(typeof OPENINGS)[number], string> = { envelope: "Wax-seal envelope", curtain: "Velvet curtain", mandapam: "Illustrated scene", doors: "3D Palace doors", candles: "Birthday candles", scratch: "Gold scratch card", none: "Open directly" };

function draftFrom(t: Template): Draft {
  const { key: _key, ...rest } = t;
  return { ...rest, sample: { ...rest.sample, date: sampleDateFromNow() } };
}

export function TemplateAdmin({ stored: initial, bases, initialKey }: { stored: StoredTemplate[]; bases: Template[]; initialKey?: string }) {
  const [stored, setStored] = useState(initial);
  const opened = initial.find((t) => t.key === initialKey);
  const openedTemplate = opened ? parseTemplate(opened.key, opened.data) : null;
  const [key, setKey] = useState<string | null>(openedTemplate ? opened!.key : null); // the stored template being edited, or null for a new one
  const [newKey, setNewKey] = useState(() => slugify(`${bases[0].key}-copy`).slice(0, 60));
  const [baseKey, setBaseKey] = useState<string | null>(opened ? opened.baseKey : bases[0].key);
  const [draft, setDraft] = useState<Draft>(() => draftFrom(openedTemplate ?? bases[0]));
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [status, setStatus] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [pending, start] = useTransition();
  const [uploading, setUploading] = useState(false);

  const editingKey = key ?? newKey;
  const preview = useMemo(() => parseTemplate(TEMPLATE_KEY_RE.test(editingKey) ? editingKey : "preview", draft), [draft, editingKey]);
  const config = useMemo(() => (preview ? sampleFromTemplate(preview) : null), [preview]);

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => ({ ...d, [k]: v }));
  const setSample = <K extends keyof Draft["sample"]>(k: K, v: Draft["sample"][K]) => setDraft((d) => ({ ...d, sample: { ...d.sample, [k]: v } }));

  function open(t: StoredTemplate) {
    const parsed = parseTemplate(t.key, t.data);
    if (!parsed) return;
    setKey(t.key);
    setBaseKey(t.baseKey);
    setDraft(draftFrom(parsed));
    setStatus(null);
  }

  function startNew(base: Template) {
    setKey(null);
    setBaseKey(base.key);
    setNewKey(slugify(`${base.key}-copy`).slice(0, 60));
    setDraft({ ...draftFrom(base), name: `${base.name} (new)` });
    setStatus(null);
  }

  function save() {
    setStatus(null);
    start(async () => {
      const r = await saveTemplate(editingKey, draft, baseKey);
      if (r.error) return setStatus({ kind: "error", text: r.error });
      const previous = stored.find((t) => t.key === editingKey);
      const row: StoredTemplate = { key: editingKey, data: draft as unknown as Record<string, unknown>, status: previous?.status ?? "draft", baseKey };
      setStored((list) => [...list.filter((t) => t.key !== editingKey), row]);
      setKey(editingKey);
      setStatus({ kind: "ok", text: row.status === "live" ? "Saved. The gallery shows the change now." : "Saved as a draft. Switch it live from Templates." });
    });
  }

  function remove() {
    if (!key) return;
    setConfirmDelete(false);
    start(async () => {
      const r = await deleteTemplate(key);
      if (r.error) return setStatus({ kind: "error", text: r.error });
      setStored((list) => list.filter((t) => t.key !== key));
      startNew(bases[0]);
      setStatus({ kind: "ok", text: "Deleted." });
    });
  }

  async function uploadArtwork(file: File) {
    setUploading(true);
    setStatus(null);
    const form = new FormData();
    form.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: form }).catch(() => null);
    const json = (await res?.json().catch(() => null)) as { url?: string; error?: string } | null;
    setUploading(false);
    if (!res?.ok) return setStatus({ kind: "error", text: json?.error || "Could not upload that image." });
    setDraft((d) => ({ ...d, artworkUrl: json?.url ?? "", opening: "mandapam" }));
  }

  const twoNames = EVENT_TYPES[draft.type].twoNames;

  return (
    <div>
      <Link href="/admin/templates" className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm" style={{ color: "var(--ink-2)" }}>
        <ArrowLeft size={16} aria-hidden="true" /> All designs
      </Link>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[220px_minmax(0,1fr)_380px]">
        {/* Templates the team has made */}
        <aside className="grid min-w-0 content-start gap-4">
          <div className="card grid gap-2 p-4">
            <p className="text-xs font-medium uppercase tracking-[0.14em]" style={{ color: "var(--ink-2)" }}>
              Team templates
            </p>
            {stored.length === 0 && (
              <p className="text-sm" style={{ color: "var(--ink-2)" }}>
                None yet. Start from a built-in design below.
              </p>
            )}
            <ul className="grid gap-1">
              {stored.map((t) => (
                <li key={t.key}>
                  <button
                    type="button"
                    onClick={() => open(t)}
                    className="flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-sm"
                    style={{ background: key === t.key ? "var(--paper-2)" : undefined }}
                  >
                    <span className="truncate">{String(t.data.name || t.key)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="card grid gap-2 p-4">
            <label className="text-xs font-medium uppercase tracking-[0.14em]" style={{ color: "var(--ink-2)" }} htmlFor="base">
              New template from
            </label>
            <select id="base" className="w-full min-w-0 rounded-md border px-2 py-2 text-sm" style={{ borderColor: "var(--line)" }} defaultValue="" onChange={(e) => { const b = bases.find((t) => t.key === e.target.value); if (b) startNew(b); e.target.value = ""; }}>
              <option value="" disabled>
                Pick a built-in design
              </option>
              {bases.map((t) => (
                <option key={t.key} value={t.key}>
                  {t.name} ({t.caption})
                </option>
              ))}
            </select>
            <button type="button" className="btn-secondary justify-center" onClick={() => startNew(bases[0])}>
              <Plus size={15} aria-hidden="true" /> Start fresh
            </button>
          </div>
        </aside>

        {/* The form */}
        <form
          className="card grid content-start gap-6 p-5"
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-xl font-medium">{key ? draft.name : "New template"}</h1>
              <p className="mt-1 text-sm" style={{ color: "var(--ink-2)" }}>
                {key ? `Key: ${key}` : "Changes show in the preview as you type. Save to the internal design library."}
              </p>
            </div>
          </div>

          <Section title="Listing">
            {!key && (
              <Field label="Template key">
                <input value={newKey} onChange={(e) => setNewKey(slugify(e.target.value).slice(0, 60))} required pattern="[a-z0-9][a-z0-9\-]{1,58}[a-z0-9]" />
              </Field>
            )}
            <Field label="Name">
              <input value={draft.name} onChange={(e) => set("name", e.target.value)} required maxLength={60} />
            </Field>
            <Field label="Caption" hint="Shown under the name, for example: First birthday">
              <input value={draft.caption} onChange={(e) => set("caption", e.target.value)} maxLength={80} />
            </Field>
            <Field label="Category">
              <select value={draft.group} onChange={(e) => set("group", e.target.value as Draft["group"])}>
                {TEMPLATE_GROUPS.map((g) => (
                  <option key={g} value={g}>
                    {GROUP_LABELS[g]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Event type" hint="Decides the wording, RSVP and ceremonies a host starts with">
              <select value={draft.type} onChange={(e) => set("type", e.target.value as EventType)}>
                {(Object.keys(EVENT_TYPES) as EventType[]).map((t) => (
                  <option key={t} value={t}>
                    {EVENT_TYPES[t].label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Description" wide>
              <textarea rows={2} value={draft.blurb} onChange={(e) => set("blurb", e.target.value)} maxLength={240} />
            </Field>
          </Section>

          <Section title="Look">
            <Field group label="Colours and fonts" wide>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {Object.entries(PRESETS).map(([k, p]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => set("preset", k)}
                    className="flex items-center gap-2 rounded-md border px-2 py-2 text-left text-xs"
                    style={{ borderColor: draft.preset === k ? "var(--ink)" : "var(--line)", boxShadow: draft.preset === k ? "inset 0 0 0 1px var(--ink)" : undefined }}
                  >
                    <span className="flex shrink-0 -space-x-1">
                      {[p.colors.bg, p.colors.accent, p.colors.ink].map((c) => (
                        <span key={c} className="h-4 w-4 rounded-full border border-white" style={{ background: c }} />
                      ))}
                    </span>
                    <span className="truncate">{p.label}</span>
                  </button>
                ))}
              </div>
            </Field>
            <Field label="Opening">
              <select value={draft.opening} onChange={(e) => set("opening", e.target.value as Draft["opening"])}>
                {OPENINGS.map((o) => (
                  <option key={o} value={o}>
                    {OPENING_LABELS[o]}
                  </option>
                ))}
              </select>
            </Field>
            {draft.opening === "mandapam" && (
              <Field group label="Scene artwork" hint="A tall image, 800 x 1200 or larger, with space for the names near the top">
                <div className="grid gap-2">
                  <select value={draft.artworkUrl ? "uploaded" : draft.openingArt} onChange={(e) => (e.target.value === "uploaded" ? undefined : setDraft((d) => ({ ...d, openingArt: e.target.value as Draft["openingArt"], artworkUrl: undefined })))}>
                    {draft.artworkUrl && <option value="uploaded">Uploaded artwork</option>}
                    {Object.entries(MANDAPAM_ARTWORK_LABELS).map(([v, l]) => (
                      <option key={v} value={v}>
                        {l}
                      </option>
                    ))}
                  </select>
                  <label className="btn-secondary relative cursor-pointer justify-center">
                    <Upload size={15} aria-hidden="true" /> {uploading ? "Uploading" : "Upload artwork"}
                    <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={uploading} onChange={(e) => e.target.files?.[0] && uploadArtwork(e.target.files[0])} />
                  </label>
                </div>
              </Field>
            )}
            <Field label="Ornament">
              <select value={draft.ornament} onChange={(e) => set("ornament", e.target.value as Draft["ornament"])}>
                {ORNAMENTS.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </Field>
            <Field label="Watercolour wash">
              <select value={draft.watercolor ?? "none"} onChange={(e) => set("watercolor", e.target.value as Draft["watercolor"])}>
                {WATERCOLORS.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </Field>
            <Field label="Background">
              <select value={draft.background ?? "flat"} onChange={(e) => set("background", e.target.value as Draft["background"])}>
                {BACKGROUNDS.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </Field>
            <Field label="Date style">
              <select value={draft.dateStyle ?? "stacked"} onChange={(e) => set("dateStyle", e.target.value as Draft["dateStyle"])}>
                {DATE_STYLES.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </Field>
            <Field label="Crest" hint="A few letters or a symbol above the names">
              <input value={draft.crest} onChange={(e) => set("crest", e.target.value)} maxLength={20} />
            </Field>
            <label className="flex items-center gap-2 self-end pb-2 text-sm">
              <input type="checkbox" checked={draft.frame} onChange={(e) => set("frame", e.target.checked)} /> Thin frame around the page
            </label>
          </Section>

          <Section title="Wording">
            <Field label="Small line above the names">
              <input value={draft.eyebrow ?? ""} onChange={(e) => set("eyebrow", e.target.value)} maxLength={60} placeholder="Save the date" />
            </Field>
            <Field label="Line under the names">
              <input value={draft.headline ?? ""} onChange={(e) => set("headline", e.target.value)} maxLength={120} placeholder="invite you to celebrate" />
            </Field>
            <Field label="Ceremonies a host starts with" hint="Separate with commas" wide>
              <input value={(draft.scheduleTitles ?? []).join(", ")} onChange={(e) => set("scheduleTitles", e.target.value.split(",").map((x) => x.trim()).filter(Boolean))} placeholder="Haldi, Wedding, Reception" />
            </Field>
            <Field label="Language">
              <select value={draft.language} onChange={(e) => set("language", e.target.value)}>
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
            </Field>
          </Section>

          <Section title="Sample invitation">
            <Field label={twoNames ? "First name" : "Name on the invitation"}>
              <input value={draft.sample.name1} onChange={(e) => setSample("name1", e.target.value)} maxLength={60} />
            </Field>
            {twoNames ? (
              <Field label="Second name">
                <input value={draft.sample.name2} onChange={(e) => setSample("name2", e.target.value)} maxLength={60} />
              </Field>
            ) : (
              <Field label="Line under the name">
                <input value={draft.sample.subline ?? ""} onChange={(e) => setSample("subline", e.target.value)} maxLength={80} placeholder="turns one" />
              </Field>
            )}
            <Field label="Venue">
              <input value={draft.sample.venue} onChange={(e) => setSample("venue", e.target.value)} maxLength={80} />
            </Field>
            <Field label="City">
              <input value={draft.sample.city} onChange={(e) => setSample("city", e.target.value)} maxLength={60} />
            </Field>
            <Field label="Address" wide>
              <input value={draft.sample.address} onChange={(e) => setSample("address", e.target.value)} maxLength={120} />
            </Field>
            <Field label="A few words about the day" wide>
              <textarea rows={2} value={draft.sample.story} onChange={(e) => setSample("story", e.target.value)} maxLength={400} />
            </Field>
          </Section>

          <div className="flex flex-wrap items-center gap-3 border-t pt-5" style={{ borderColor: "var(--line)" }}>
            <button type="submit" className="btn-primary" disabled={pending}>
              {pending ? "Saving" : "Save design"}
            </button>
            {key && (confirmDelete ? (
              <span className="ml-auto flex flex-wrap items-center gap-2">
                <span className="text-sm" style={{ color: "var(--ink-2)" }}>Invitations made from it keep their design.</span>
                <button type="button" className="btn-secondary" onClick={remove} disabled={pending} style={{ color: "#8e2f23" }}>Delete design</button>
                <button type="button" className="btn-secondary" onClick={() => setConfirmDelete(false)}>Keep it</button>
              </span>
            ) : (
              <button type="button" className="btn-secondary ml-auto" onClick={() => setConfirmDelete(true)} disabled={pending}>
                <Trash2 size={15} aria-hidden="true" /> Delete
              </button>
            ))}
            {status && (
              <p role={status.kind === "error" ? "alert" : "status"} className={`w-full text-sm ${status.kind === "error" ? "text-red-700" : ""}`} style={status.kind === "ok" ? { color: "#1f6b34" } : undefined}>
                {status.text}
              </p>
            )}
          </div>
        </form>

        {/* Live preview on a phone-sized screen */}
        <div className="lg:sticky lg:top-6 lg:self-start">
          <p className="mb-2 text-xs font-medium uppercase tracking-[0.14em]" style={{ color: "var(--ink-2)" }}>
            Live preview
          </p>
          {/* The transform makes the invitation's full-screen layers (its opening, music button) fill this frame, not the window. */}
          <div data-clips className="mx-auto h-[760px] w-full max-w-[400px] overflow-hidden rounded-[28px] border-[8px] shadow-xl" style={{ borderColor: "#23211f", transform: "translateZ(0)" }}>
            <div className="h-full overflow-y-auto">{config ? <Invitation key={`${draft.opening}-${draft.preset}`} config={config} slug="template-preview" preview /> : <p className="p-6 text-sm">Give the template a name to see it.</p>}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="grid gap-4 sm:grid-cols-2">
      <legend className="mb-3 text-sm font-medium">{title}</legend>
      {children}
    </fieldset>
  );
}

// A label wrapping its control, so clicking the caption focuses it. Fields that hold their
// own buttons or labels (group) use a plain container instead.
function Field({ label, hint, wide, group, children }: { label: string; hint?: string; wide?: boolean; group?: boolean; children: React.ReactNode }) {
  const Tag = group ? "div" : "label";
  return (
    <Tag className={`field ${wide ? "sm:col-span-2" : ""}`}>
      <span className="label">{label}</span>
      {children}
      {hint && (
        <span className="text-xs" style={{ color: "var(--ink-2)" }}>
          {hint}
        </span>
      )}
    </Tag>
  );
}

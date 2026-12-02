"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, RotateCcw, Palette, SlidersHorizontal, Share2, Database, Download, Link2, Copy, ExternalLink, X } from "lucide-react";
import { displayTitle, FONT_PAIRS, PRESETS } from "@/lib/themes";
import { draftKey, encodeDraft, googleMapsLink, previewFromDraft } from "@/lib/template-draft";
import { OPENINGS, type InviteConfig, type PreviewRsvp } from "@/lib/types";
import { FEATURES } from "@/lib/features";
import { slugify } from "@/lib/format";
import { ILLUSTRATED_REVEALS } from "@/lib/mandapam-artwork";
import type { Template } from "@/lib/templates";
import styles from "@/app/templates/studio.module.css";
import { StudioQuickStart } from "./StudioQuickStart";
import { DateTimeField } from "./DateTimeField";
import { SecondLanguageFields } from "./SecondLanguageFields";
import shared from "@/app/landing.module.css";

const defaultOpeningOptions = {
  mandapam: ["Illustrated envelope", "Open a wax-sealed envelope against the template artwork."],
  doors: ["3D Palace doors", "Carved doors swing open with golden light."],
  envelope: ["Classic envelope", "Tap the seal to unfold the invitation."],
  curtain: ["Velvet curtain", "Reveal the invitation behind a pair of curtains."],
  candles: ["Birthday candles", "Blow or tap to extinguish the candles."],
  scratch: ["Gold scratch card", "Scratch away the foil to reveal the date."],
  none: ["Open directly", "Take guests straight to the invitation."],
};

const fields = [
  ["name1", "Name or event title"], ["name2", "Second name"], ["dateTime", "Date and time"],
  ["venue", "Venue"], ["address", "Street address"], ["city", "City"],
  ["slug", "URL slug"], ["crest", "Emblem"], ["eyebrow", "Opening line"],
  ["headline", "Invitation wording"], ["subline", "Subtitle"],
] as const;
const editFields: Record<string, string> = { names: "name1", eyebrow: "eyebrow", headline: "headline", subline: "subline", crest: "crest" };

const stylePresets = [
  { name: "Traditional stationery", preset: "kasavu", opening: "mandapam" },
  { name: "Evening invitation", preset: "nightsky", opening: "curtain" },
  { name: "Clean editorial", preset: "slate", opening: "none" },
] as const;

export function TemplateStudio({ template, sample, signedIn }: { template: Template; sample: InviteConfig; signedIn: boolean }) {
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [tab, setTab] = useState<"start" | "details" | "design" | "share" | "rsvps">("start");
  const [mobileView, setMobileView] = useState<"edit" | "preview">("edit");
  const [guestName, setGuestName] = useState("");
  const [ceremony, setCeremony] = useState("");
  const [replies, setReplies] = useState<PreviewRsvp[]>([]);
  const [notice, setNotice] = useState("");
  const [revision, setRevision] = useState(0);
  const [storageError, setStorageError] = useState(false);
  const mapsValue = draft.mapsUrl ?? "";
  const invalidMap = googleMapsLink(mapsValue) === undefined;
  const frame = useRef<HTMLIFrameElement>(null);
  const router = useRouter();
  const defaults: Record<string, string> = { eyebrow: sample.texts.eyebrow, headline: sample.event.headline };
  const config = previewFromDraft(sample, draft);
  const illustratedReveal = ILLUSTRATED_REVEALS[config.theme.openingArt];
  const openingOptions = illustratedReveal
    ? { ...defaultOpeningOptions, mandapam: [illustratedReveal.name, illustratedReveal.hint] }
    : defaultOpeningOptions;
  const invalidWhatsApp = config.rsvp.mode === "whatsapp" && !/^\d{8,15}$/.test(draft.whatsapp?.replace(/\D/g, "") ?? "");
  const invalidUpi = Boolean(draft.upiId?.trim()) && !config.extras.gift.upiId;
  const title = displayTitle(config);
  const slug = draft.slug || slugify(title);
  const ceremonyOptions = [
    { key: "", label: "All ceremonies", events: undefined },
    ...(config.schedule.length > 2 ? [{ key: "main-events", label: "Main events", events: config.schedule.slice(1).map(event => event.key) }] : []),
    ...(config.schedule.length > 1 ? config.schedule.map(event => ({ key: event.key, label: `${event.title} only`, events: [event.key] })) : []),
  ];
  const access = ceremonyOptions.find(option => option.key === ceremony);
  const guest = { name: guestName.trim(), token: "", events: access?.events };
  const previewMessage = { type: "invite-config", config, guest };
  const latest = useRef(previewMessage);
  const json = JSON.stringify({ template: template.key, slug, config }, null, 2);
  const shareText = [guestName.trim() ? `Hi ${guestName.trim()},` : "", `You’re invited to ${title}.`,
    ceremony ? access?.label : "", config.venue.name].filter(Boolean).join("\n");

  useEffect(() => {
    try {
      // Edits are kept in this browser between visits, not just for the open tab.
      const saved = localStorage.getItem(draftKey(template.key)) ?? sessionStorage.getItem(draftKey(template.key));
      if (saved) {
        const data = JSON.parse(saved);
        if (data && typeof data === "object") {
          setDraft(Object.fromEntries(Object.entries(data).filter((entry): entry is [string, string] => typeof entry[1] === "string")));
        }
      }
    } catch { /* A draft can still be edited with storage disabled. */ }
  }, [template.key]);

  useEffect(() => {
    latest.current = previewMessage;
    frame.current?.contentWindow?.postMessage(previewMessage, location.origin);
  }, [previewMessage]);

  useEffect(() => {
    function receive(event: MessageEvent) {
      if (event.origin !== location.origin || event.source !== frame.current?.contentWindow) return;
      if (event.data?.type === "preview-ready") {
        frame.current?.contentWindow?.postMessage(latest.current, location.origin);
      }
      if (event.data?.type === "preview-rsvp" && event.data.reply) {
        setReplies(current => [...current, event.data.reply]);
      }
      if (event.data?.type === "edit-field") {
        const field = editFields[event.data.field];
        if (!field) return;
        setTab("details");
        setMobileView("edit");
        requestAnimationFrame(() => document.getElementById(`studio-${field}`)?.focus());
      }
    }
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, []);

  function saveDraft(next: Record<string, string>) {
    setDraft(next);
    try {
      localStorage.setItem(draftKey(template.key), JSON.stringify(next));
      sessionStorage.setItem(draftKey(template.key), JSON.stringify(next)); // read by the draft flow after sign-in
    } catch { /* Try again on continue. */ }
  }

  // A link to the visitor's own invitation, carrying their edits, so it can be opened and shared
  // before an account exists.
  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const shareDialog = useRef<HTMLDialogElement>(null);
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(location.origin), []);
  const previewLink = `${origin}/templates/${template.key}?embed=1&d=${encodeDraft(draft)}`;
  useEffect(() => {
    const dialog = shareDialog.current;
    if (!dialog) return;
    if (shareOpen && !dialog.open) dialog.showModal();
    if (!shareOpen && dialog.open) dialog.close();
  }, [shareOpen]);
  async function copyPreviewLink() {
    try {
      await navigator.clipboard.writeText(previewLink);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch { /* The link stays selectable in the field. */ }
  }

  function update(key: string, value: string) {
    saveDraft({ ...draft, [key]: key === "slug" ? slugify(value) : value });
  }

  function downloadConfig() {
    const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${slug || template.key}-config.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function switchMobileView(view: "edit" | "preview") {
    if (view === mobileView) return;
    setMobileView(view);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function continueToDraft() {
    if (invalidMap) {
      setTab("details");
      setMobileView("edit");
      requestAnimationFrame(() => document.getElementById("studio-mapsUrl")?.focus());
      return;
    }
    if (invalidWhatsApp || invalidUpi) {
      setTab("details");
      setMobileView("edit");
      requestAnimationFrame(() => document.getElementById(invalidWhatsApp ? "studio-whatsapp" : "studio-upi")?.focus());
      return;
    }
    try {
      sessionStorage.setItem(draftKey(template.key), JSON.stringify(draft));
      const target = `/dashboard/new?template=${encodeURIComponent(template.key)}`;
      router.push(signedIn ? target : `/login?next=${encodeURIComponent(target)}`);
    } catch { setStorageError(true); }
  }

  const featuredPalettes = Array.from(new Set([sample.theme.preset, config.theme.preset, "kasavu", "rose", "nightsky", "slate"]));
  const paletteButton = (key: string) => {
    const palette = PRESETS[key];
    return (
      <button type="button" key={key} aria-pressed={config.theme.preset === key} onClick={() => update("preset", key)}>
        <span className={styles.swatches} aria-hidden="true">
          {[palette.colors.ink, palette.colors.accent, palette.colors.bg].map((colour, index) => <i key={index} style={{ background: colour }} />)}
        </span>
        {palette.label}
      </button>
    );
  };
  return (
    <main className={`${shared.page} ${styles.studio}`}>
      <header className={styles.header}>
        <div className={`${shared.shell} ${styles.headerInner}`}>
          <Link href={`/templates/${template.key}`}><ArrowLeft size={16} /> Back to sample</Link>
          <h1>{template.name}</h1>
          <div className={styles.headerActions}>
            <button type="button" className={shared.secondary} onClick={continueToDraft}>Continue to draft</button>
            <button type="button" className={shared.primary} onClick={() => setShareOpen(true)}><Link2 size={16} aria-hidden="true" /> Share preview</button>
          </div>
        </div>
        <div className={styles.mobileSwitch} role="group" aria-label="Studio view">
          <button type="button" aria-pressed={mobileView === "edit"} onClick={() => switchMobileView("edit")}>Edit</button>
          <button type="button" aria-pressed={mobileView === "preview"} onClick={() => switchMobileView("preview")}>Preview</button>
        </div>
      </header>
      <dialog ref={shareDialog} className={styles.shareDialog} aria-labelledby="share-title" onClose={() => setShareOpen(false)}>
        <div className={styles.shareHead}>
          <h2 id="share-title">Share your invitation</h2>
          <button type="button" aria-label="Close" onClick={() => setShareOpen(false)}><X size={18} /></button>
        </div>
        <p>This link opens your invitation exactly as it looks now. Send it to family to see it, or open it on your phone.</p>
        <input className={styles.shareLink} readOnly value={previewLink} onFocus={(event) => event.currentTarget.select()} aria-label="Preview link" />
        <div className={styles.shareActions}>
          <button type="button" className={shared.primary} onClick={copyPreviewLink}><Copy size={16} aria-hidden="true" /> {copied ? "Copied" : "Copy link"}</button>
          <a className={shared.secondary} href={`https://wa.me/?text=${encodeURIComponent(`${shareText}\n${previewLink}`)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
          <a className={shared.secondary} href={previewLink} target="_blank" rel="noopener noreferrer"><ExternalLink size={16} aria-hidden="true" /> Open</a>
        </div>
      </dialog>
      {storageError && <p className={styles.error} role="alert">Enable session storage to carry your changes into a draft.</p>}
      <div className={`${shared.shell} ${styles.workspace}`} data-mobile-view={mobileView}>
        <section className={styles.canvas} aria-label="Live invitation preview">
          <div className={styles.canvasBar}>
            <span>Live preview</span>
            <button type="button" onClick={() => setRevision(value => value + 1)}><RotateCcw size={15} /> Replay opening</button>
          </div>
          <div className={styles.mount}>
            <iframe key={revision} ref={frame} title="Live invitation preview" src="/preview" />
          </div>
        </section>
        <div className={styles.workbench}>
        <section className={styles.inspector} aria-label="Customization controls">
          <nav aria-label="Customization sections">
            <button type="button" aria-pressed={tab === "start"} onClick={() => setTab("start")}>Quick start</button>
            <button type="button" aria-pressed={tab === "design"} onClick={() => setTab("design")}><Palette size={16} /> Design & Reveal</button>
            <button type="button" aria-pressed={tab === "details"} onClick={() => setTab("details")}><SlidersHorizontal size={16} /> Event details</button>
            <button type="button" aria-pressed={tab === "share"} onClick={() => setTab("share")}><Share2 size={16} /> WhatsApp Share</button>
            {/* A developer's view of the configuration: only while developing (or with replies, for test RSVPs). */}
            {(FEATURES.replies || process.env.NODE_ENV === "development") && (
              <button type="button" aria-pressed={tab === "rsvps"} onClick={() => setTab("rsvps")}><Database size={16} /> {FEATURES.replies ? "RSVPs & JSON" : "JSON"}</button>
            )}
          </nav>
          {notice && <p className={styles.notice} role="status">{notice}</p>}
          {tab === "start" ? <StudioQuickStart sample={sample} draft={draft} update={update} onDetails={() => setTab("details")} />
          : tab === "details" ? (
            <div className={styles.controls}>
              <p>Edit the details, then open the preview to check your invitation.</p>
              <div className={styles.fieldGrid}>
              {fields.filter(([key]) => key !== "name2" || sample.hosts.name2).map(([key, label]) => (
                <label key={key} className="field" htmlFor={`studio-${key}`}>
                  {label}
                  {key === "dateTime" ? (
                    <DateTimeField id={`studio-${key}`} value={draft[key] ?? ""} onChange={value => update(key, value)} />
                  ) : (
                    <input id={`studio-${key}`} type="text"
                      placeholder={key === "slug" ? slug : key === "name1" || key === "name2" ? sample.hosts[key] : undefined}
                      value={draft[key] ?? defaults[key] ?? ""} maxLength={250} onChange={event => update(key, event.target.value)} />
                  )}
                </label>
              ))}
              </div>
              <label className="field" htmlFor="studio-story">
                A note to guests
                <textarea id="studio-story" rows={4} maxLength={1500} value={draft.story ?? ""} onChange={event => update("story", event.target.value)} />
              </label>
              <div className="grid gap-1.5">
                {/* Same label style as the venue fields above; the hint and error sit underneath. */}
                <label className="field" htmlFor="studio-mapsUrl">
                  Google Maps link
                  <input id="studio-mapsUrl" type="url" autoComplete="off" spellCheck={false}
                    placeholder="https://maps.app.goo.gl/..." aria-invalid={invalidMap}
                    aria-describedby={invalidMap ? "studio-map-hint studio-map-error" : "studio-map-hint"}
                    value={mapsValue} maxLength={2048} onChange={event => update("mapsUrl", event.target.value)} />
                </label>
                <p id="studio-map-hint">In Google Maps, open the location and choose Share → Copy link.</p>
                {invalidMap && <p id="studio-map-error" role="alert">Paste a Google Maps link starting with https://maps.app.goo.gl/ or https://www.google.com/maps/.</p>}
              </div>
              <label className={styles.checkbox}>
                <input type="checkbox" checked={config.venue.embedMap} onChange={event => update("embedMap", event.target.checked ? "yes" : "no")} />
                Show a map based on the venue address
              </label>
              {!sample.extras.birthdaySurprise && <SecondLanguageFields primary={config.event.language} value={config.extras.alternateLanguage}
                schedule={config.schedule} twoNames={Boolean(sample.hosts.name2)}
                onChange={value => update("alternateLanguage", value ? JSON.stringify(value) : "")} />}
              <fieldset>
                <legend>Preview ceremony access</legend>
                <div className={styles.pills}>
                  {ceremonyOptions.map(option => <button type="button" key={option.key} aria-pressed={ceremony === option.key} onClick={() => setCeremony(option.key)}>{option.label}</button>)}
                </div>
              </fieldset>
              {FEATURES.replies && <>
              <label className="field">
                How guests RSVP
                <select value={config.rsvp.mode} onChange={event => update("rsvpMode", event.target.value)}>
                  <option value="form">Invitation form</option>
                  <option value="both">Form and WhatsApp</option>
                  <option value="whatsapp">WhatsApp only</option>
                </select>
              </label>
              {config.rsvp.mode !== "form" && <label className="field">WhatsApp number with country code
                <input id="studio-whatsapp" type="tel" aria-invalid={invalidWhatsApp} value={draft.whatsapp ?? ""} placeholder="919876543210" onChange={event => update("whatsapp", event.target.value)} />
                {invalidWhatsApp && <p role="alert">Enter a WhatsApp number with its country code.</p>}
              </label>}
              <label className={styles.checkbox}>
                <input type="checkbox" checked={!!config.extras.wishBook} onChange={event => update("wishBook", event.target.checked ? "yes" : "no")} /> Guest wish book
              </label>
              {template.type === "corporate" && config.rsvp.mode !== "whatsapp" && <label className={styles.checkbox}>
                <input type="checkbox" checked={config.rsvp.tickets} onChange={event => update("tickets", event.target.checked ? "yes" : "no")} /> QR pass for confirmed guests
              </label>}
              </>}
              <label className="field">
                Open invitation at
                <DateTimeField value={draft.unlockAt ?? ""} onChange={value => update("unlockAt", value)} placeholder="Straight away (no countdown)" />
                <p>Optional. Guests see a countdown until this time in {config.event.timezone}.</p>
              </label>
              {template.type !== "corporate" && <>
                <label className="field">UPI gift address
                  <input id="studio-upi" aria-invalid={invalidUpi} value={draft.upiId ?? ""} placeholder="name@bank" maxLength={100} onChange={event => update("upiId", event.target.value)} />
                  {invalidUpi && <p role="alert">Use a UPI address in the format name@bank.</p>}
                </label>
                <label className="field">UPI recipient name
                  <input value={draft.upiName ?? ""} maxLength={100} onChange={event => update("upiName", event.target.value)} />
                </label>
                <label className="field">Gift note
                  <textarea rows={3} value={draft.giftNote ?? ""} maxLength={500} onChange={event => update("giftNote", event.target.value)} />
                </label>
              </>}
            </div>
          ) : tab === "share" ? (
            <div className={styles.controls}>
              <div className={styles.fieldGrid}>
                <label className="field">Personalized guest name
                  <input value={guestName} onChange={event => setGuestName(event.target.value)} maxLength={100} placeholder="Guest or family name" />
                </label>
                <label className="field">Ceremony access
                  <select value={ceremony} onChange={event => setCeremony(event.target.value)}>
                    {ceremonyOptions.map(option => <option key={option.key} value={option.key}>{option.label}</option>)}
                  </select>
                </label>
              </div>
              <section className={styles.sharePreview} aria-label="WhatsApp share card preview">
                <span>WhatsApp card preview</span>
                <div className={styles.shareCard}>
                  <div style={{ background: config.theme.colors.bgDeep, color: config.theme.colors.ink }}>
                    {config.texts.crest && <span>{config.texts.crest}</span>}
                    <strong>{title}</strong>
                    {guestName.trim() && <span>Especially for {guestName.trim()}</span>}
                  </div>
                  <p>{config.event.headline || template.caption}</p>
                </div>
              </section>
              <p>Publish your invitation, then open Guests in the dashboard to create a real link with ceremony access.</p>
              <div className={styles.actions}>
                <button type="button" className={shared.secondary} onClick={async () => {
                  try { await navigator.clipboard.writeText(shareText); setNotice("Message copied."); }
                  catch { setNotice("Clipboard unavailable. You can open the message in WhatsApp."); }
                }}>Copy message</button>
                <a className={shared.secondary} target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}>Open WhatsApp</a>
                <button type="button" className={shared.primary} onClick={continueToDraft}>Continue to draft</button>
              </div>
            </div>
          ) : tab === "rsvps" ? (
            <div className={styles.controls}>
              {FEATURES.replies && <>
              <div className={styles.actions}><strong>Test RSVPs ({replies.length})</strong><span>Total guests {replies.reduce((total, reply) => total + reply.partySize, 0)}</span></div>
              {replies.length ? <ul className={styles.replies}>{replies.map((reply, index) => (
                <li key={index}><strong>{reply.name}</strong><span>{reply.attending ? `${reply.partySize} attending · ${reply.ceremonies.join(", ")}` : "Declined"}</span></li>
              ))}</ul> : <p className={styles.empty}>Send a sample RSVP in the phone preview to see it here.</p>}
              </>}
              <div className={styles.actions}><strong>Invitation configuration</strong><button type="button" className={shared.secondary} onClick={downloadConfig}><Download size={15} /> Download JSON</button></div>
              <pre className={styles.json} tabIndex={0}>{json}</pre>
            </div>
          ) : (
            <div className={styles.controls}>
              <fieldset>
                <legend>Opening effect</legend>
                <div className={styles.effects}>
                  {OPENINGS.filter(value => value !== "candles" || template.type === "birthday").map(value => (
                    <button key={value} type="button" aria-pressed={config.theme.opening === value} onClick={() => update("opening", value)}>
                      <strong>{openingOptions[value][0]}</strong>
                      <small>{openingOptions[value][1]}</small>
                    </button>
                  ))}
                </div>
              </fieldset>
              <fieldset>
                <legend>Colour palette</legend>
                <div className={styles.effects}>
                  {featuredPalettes.map(paletteButton)}
                </div>
                <details className={styles.more}>
                  <summary>More palettes</summary>
                  <div className={styles.effects}>
                    {Object.keys(PRESETS).filter(key => !featuredPalettes.includes(key)).map(paletteButton)}
                  </div>
                </details>
              </fieldset>
              <fieldset>
                <legend>Style presets</legend>
                <div className={styles.effects}>
                  {stylePresets.map(({ name, preset, opening }) => {
                    const palette = PRESETS[preset];
                    return (
                      <button key={name} type="button" aria-pressed={config.theme.preset === preset && config.theme.opening === opening}
                        onClick={() => saveDraft({ ...draft, preset, opening })}>
                        <strong>{name}</strong>
                        <span className={styles.swatches} aria-hidden="true">
                          {[palette.colors.ink, palette.colors.accent, palette.colors.bg].map(colour => <i key={colour} style={{ background: colour }} />)}
                        </span>
                        <small>{openingOptions[opening][0]}</small>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
              <label className="field" htmlFor="studio-font">
                Typography
                <select id="studio-font" value={draft.font ?? ""} onChange={event => update("font", event.target.value)}>
                  <option value="">Use palette typography</option>
                  {Object.entries(FONT_PAIRS).map(([key, pair]) => <option key={key} value={key}>{pair.label}</option>)}
                </select>
              </label>
              {(config.theme.opening === "mandapam" || config.theme.opening === "envelope" || config.theme.opening === "curtain") && (
                <label className="field" htmlFor="studio-sealText">
                  Envelope seal text
                  <input id="studio-sealText" maxLength={12} placeholder="Uses your initials" value={draft.sealText ?? ""} onChange={event => update("sealText", event.target.value)} />
                </label>
              )}
              <div className={styles.featureGrid}>
                <label className={styles.checkbox}>
                  <input type="checkbox" checked={!!config.theme.foil} onChange={event => update("foil", event.target.checked ? "yes" : "no")} />
                  Gold foil shimmer on names
                </label>
                {FEATURES.replies && <>
                <label className={styles.checkbox}>
                  <input type="checkbox" checked={!!config.extras.wishBook} onChange={event => update("wishBook", event.target.checked ? "yes" : "no")} />
                  Guest wish book
                </label>
                {template.type === "corporate" && config.rsvp.mode !== "whatsapp" && (
                  <label className={styles.checkbox}>
                    <input type="checkbox" checked={config.rsvp.tickets} onChange={event => update("tickets", event.target.checked ? "yes" : "no")} />
                    Corporate QR pass
                  </label>
                )}
                </>}
              </div>
            </div>
          )}
        </section>
        </div>
      </div>
    </main>
  );
}

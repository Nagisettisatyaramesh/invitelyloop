"use client";

import Link from "@/components/Link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, RotateCcw, Palette, SlidersHorizontal, Share2, Database, Link2, Copy, ExternalLink, X, Sparkles } from "lucide-react";
import { CLASSIC_INKS, displayTitle, FONT_PAIRS, PRESETS } from "@/lib/themes";
import { draftKey, encodeDraft, googleMapsLink, previewFromDraft } from "@/lib/template-draft";
import type { InviteConfig, PreviewRsvp } from "@/lib/types";
import { FEATURES } from "@/lib/features";
import { SHARE_DESCRIPTION } from "@/lib/brand";
import { slugify } from "@/lib/format";
import { ILLUSTRATED_REVEALS } from "@/lib/mandapam-artwork";
import type { Template } from "@/lib/templates";
import styles from "@/app/templates/studio.module.css";
import { StudioQuickStart } from "./StudioQuickStart";
import { DateTimeField } from "./DateTimeField";
import { SecondLanguageFields } from "./SecondLanguageFields";
import { StudioFamilyFields, StudioMusicFields, StudioPhotoFields, StudioVideoFields } from "./StudioMediaFields";
import { readYouTube } from "@/lib/youtube";
import shared from "@/app/landing.module.css";
import { createInvite, saveInvite, setPublished } from "@/app/dashboard/actions";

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


// A saved invitation being edited (from the host dashboard); without it, a visitor trying a
// design, whose edits are kept in this browser until they save.
export type SavedInvite = { id: string; draft: Record<string, string>; slug: string; published: boolean };

export function TemplateStudio({ template, sample, signedIn, saved }: { template: Template; sample: InviteConfig; signedIn: boolean; saved?: SavedInvite }) {
  const [draft, setDraft] = useState<Record<string, string>>(saved?.draft ?? {});
  const [saveState, setSaveState] = useState<"" | "saving" | "saved" | "unsaved">("");
  const [saveError, setSaveError] = useState("");
  const [liveSlug, setLiveSlug] = useState(saved?.slug ?? "");
  const autoSaved = useRef(false);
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
  // Whether the design names two people (a couple) or one; from the design itself, because a saved
  // invitation's starting point has no names in it.
  const twoNames = Boolean(template.sample.name2);
  const config = useMemo(() => previewFromDraft(sample, draft), [sample, draft]);
  const illustratedReveal = ILLUSTRATED_REVEALS[config.theme.openingArt];
  const openingOptions = illustratedReveal
    ? { ...defaultOpeningOptions, mandapam: [illustratedReveal.name, illustratedReveal.hint] }
    : defaultOpeningOptions;
  const invalidWhatsApp = config.rsvp.mode === "whatsapp" && !/^\d{8,15}$/.test(draft.whatsapp?.replace(/\D/g, "") ?? "");
  const invalidMusic = draft.music === "youtube" && Boolean(draft.musicUrl?.trim()) && !readYouTube(draft.musicUrl);
  const invalidVideo = Boolean(draft.videoUrl?.trim()) && !readYouTube(draft.videoUrl);
  const title = displayTitle(config);
  const slug = draft.slug || slugify(title);
  const ceremonyOptions = useMemo(() => [
    { key: "", label: "All ceremonies", events: undefined },
    ...(config.schedule.length > 2 ? [{ key: "main-events", label: "Main events", events: config.schedule.slice(1).map(event => event.key) }] : []),
    ...(config.schedule.length > 1 ? config.schedule.map(event => ({ key: event.key, label: `${event.title} only`, events: [event.key] })) : []),
  ], [config.schedule]);
  const access = ceremonyOptions.find(option => option.key === ceremony);
  // Memoised, so the preview frame is sent the invitation only when it actually changes.
  const guest = useMemo(() => ({ name: guestName.trim(), token: "", events: access?.events }), [guestName, access]);
  const previewMessage = useMemo(() => ({ type: "invite-config", config, guest }), [config, guest]);
  const latest = useRef(previewMessage);

  useEffect(() => {
    if (saved) return; // a saved invitation starts from what was saved
    try {
      // Edits are kept in this browser between visits, not just for the open tab.
      const stored = localStorage.getItem(draftKey(template.key)) ?? sessionStorage.getItem(draftKey(template.key));
      if (stored) {
        const data = JSON.parse(stored);
        if (data && typeof data === "object") {
          const kept = Object.fromEntries(Object.entries(data).filter((entry): entry is [string, string] => typeof entry[1] === "string"));
          setDraft(kept);
          // Back from signing in to save (?save=1): save these edits now, once.
          if (signedIn && new URLSearchParams(location.search).get("save") === "1" && !autoSaved.current) {
            autoSaved.current = true;
            saveNew(kept);
          }
        }
      }
    } catch { /* A draft can still be edited with storage disabled. */ }
    // saveNew only reads stable values (template, router); this runs once per design.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [template.key, saved, signedIn]);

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

  // A saved draft is published from the Share tab: guests are only ever sent its own address,
  // never a preview link (which would not follow later edits). Saves pending edits first.
  const [publishing, setPublishing] = useState(false);
  async function publishNow() {
    if (!saved) return;
    setPublishing(true);
    setSaveError("");
    const save = await saveInvite(saved.id, draft);
    const result = save.ok ? await setPublished(saved.id, true) : save;
    // Not paid for yet: the edits are saved, so go to checkout, which publishes once paid.
    if (!result.ok && "needsPayment" in result && result.needsPayment) { router.push(`/pay/${saved.id}`); return; }
    if (save.ok) { setLiveSlug(save.slug); setSaveState("saved"); }
    if (!result.ok) setSaveError(result.error);
    router.refresh(); // the page gives the studio the published state
    setPublishing(false);
  }

  function saveDraft(next: Record<string, string>) {
    setDraft(next);
    if (saved) { setSaveState("unsaved"); return; }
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
  // A published invitation is shared at its own address; otherwise the link carries the edits.
  const isLive = Boolean(saved?.published && liveSlug);
  const previewLink = saved?.published && liveSlug ? `${origin}/s/${liveSlug}` : `${origin}/templates/${template.key}?embed=1&d=${encodeDraft(draft)}`;
  // The guest's own link: the invitation with this guest's name and ceremonies.
  const guestQuery = [guestName.trim() ? `g=${encodeURIComponent(guestName.trim())}` : "", access?.events?.length ? `c=${access.events.join(",")}` : ""].filter(Boolean).join("&");
  const guestLink = guestQuery ? `${previewLink}${previewLink.includes("?") ? "&" : "?"}${guestQuery}` : previewLink;
  // The link-preview image follows the edits once typing pauses, not on every key.
  const ogNow = `/templates/${template.key}/og?d=${encodeDraft(draft)}${guestName.trim() ? `&g=${encodeURIComponent(guestName.trim().slice(0, 60))}` : ""}`;
  const [ogImage, setOgImage] = useState(ogNow);
  useEffect(() => {
    const timer = window.setTimeout(() => setOgImage(ogNow), 700);
    return () => window.clearTimeout(timer);
  }, [ogNow]);
  const shareText = [guestName.trim() ? `Hi ${guestName.trim()},` : "", `You’re invited to ${title}.`,
    // The ceremonies this guest is invited to, by name (not the studio's "… only" wording).
    access?.events?.length ? config.schedule.filter(event => access.events?.includes(event.key)).map(event => event.title).join(", ") : "", config.venue.name, "", `Open your invitation: ${guestLink}`].filter((line, i) => line || i === 4).join("\n");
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
    // Colours, type and foil show on the page, not the opening: bring the page into view.
    if (["ink", "preset", "font", "foil"].includes(key)) {
      requestAnimationFrame(() => frame.current?.contentWindow?.postMessage({ type: "invite-show-page" }, location.origin));
    }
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
    if (invalidWhatsApp || invalidMusic || invalidVideo) {
      setTab("details");
      setMobileView("edit");
      requestAnimationFrame(() => document.getElementById(invalidWhatsApp ? "studio-whatsapp" : invalidMusic ? "studio-musicUrl" : "studio-videoUrl")?.focus());
      return;
    }
    setSaveError("");
    if (saved) {
      setSaveState("saving");
      void saveInvite(saved.id, draft).then((result) => {
        if (result.ok) { setSaveState("saved"); setLiveSlug(result.slug); router.refresh(); }
        else { setSaveState("unsaved"); setSaveError(result.error); }
      });
      return;
    }
    if (!signedIn) {
      // Sign in, then come back here and save: the edits wait in this browser meanwhile.
      try { localStorage.setItem(draftKey(template.key), JSON.stringify(draft)); } catch { setStorageError(true); return; }
      router.push(`/login?next=${encodeURIComponent(`/templates/${template.key}/customize?save=1`)}`);
      return;
    }
    saveNew(draft);
  }

  // A new invitation from these edits, then on to it in the dashboard.
  function saveNew(edits: Record<string, string>) {
    setSaveState("saving");
    void createInvite(template.key, edits).then((result) => {
      if (!result.ok) { setSaveState(""); setSaveError(result.error); return; }
      try { localStorage.removeItem(draftKey(template.key)); sessionStorage.removeItem(draftKey(template.key)); } catch { /* nothing kept */ }
      router.push(`/dashboard/${result.id}`);
    });
  }

  // A fixed short list: picking a palette never reorders the tiles under the pointer.
  const featuredPalettes = Array.from(new Set([sample.theme.preset, "kasavu", "rose", "nightsky", "slate"]));
  // Illustrated weddings and engagements are printed stationery: their colour is an ink choice.
  const classicDesign = (template.type === "wedding" || template.type === "engagement") && sample.theme.layout !== "website" && sample.theme.opening === "mandapam";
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
          {saved
            ? <Link href="/dashboard"><ArrowLeft size={16} /> Your invitations</Link>
            : <Link href={`/templates/${template.key}`}><ArrowLeft size={16} /> Back to sample</Link>}
          <h1>{template.name}</h1>
          <div className={styles.headerActions}>
            {saveState && <span className={styles.saveState} role="status">{saveState === "saving" ? "Saving…" : saveState === "saved" ? "Saved" : "Unsaved changes"}</span>}
            <button type="button" className={FEATURES.accounts ? shared.secondary : shared.primary} onClick={() => setShareOpen(true)}><Link2 size={16} aria-hidden="true" /> Share preview</button>
            {FEATURES.accounts && <button type="button" id="studio-save" className={shared.primary} onClick={continueToDraft} disabled={saveState === "saving"}>{saved ? "Save" : signedIn ? "Save invitation" : "Sign in to save"}</button>}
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
        {isLive ? (
          <p>This is your published invitation&apos;s own link. Send it to your guests.</p>
        ) : (
          <p>This link shows how your invitation looks now, for you and family to check. It is marked <strong>PREVIEW</strong> across the page. To share the real invitation with guests, {saved ? "publish it" : "save it and publish it"}.</p>
        )}
        <input className={styles.shareLink} readOnly value={previewLink} onFocus={(event) => event.currentTarget.select()} aria-label={isLive ? "Invitation link" : "Preview link"} />
        <div className={styles.shareActions}>
          <button type="button" className={shared.primary} onClick={copyPreviewLink}><Copy size={16} aria-hidden="true" /> {copied ? "Copied" : "Copy link"}</button>
          {isLive && <a className={shared.secondary} href={`https://wa.me/?text=${encodeURIComponent(`${shareText}\n${previewLink}`)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
          <a className={shared.secondary} href={previewLink} target="_blank" rel="noopener noreferrer"><ExternalLink size={16} aria-hidden="true" /> Open</a>
        </div>
      </dialog>
      {storageError && <p className={styles.error} role="alert">Allow this site to store data in your browser, so your changes are kept while you sign in.</p>}
      {saveError && <p className={styles.error} role="alert">{saveError}</p>}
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
            <button type="button" aria-pressed={tab === "start"} onClick={() => setTab("start")}><Sparkles size={16} /> Start</button>
            <button type="button" aria-pressed={tab === "design"} onClick={() => setTab("design")}><Palette size={16} /> Design</button>
            <button type="button" aria-pressed={tab === "details"} onClick={() => setTab("details")}><SlidersHorizontal size={16} /> Details</button>
            <button type="button" aria-pressed={tab === "share"} onClick={() => setTab("share")}><Share2 size={16} /> Share</button>
            {FEATURES.replies && (
              <button type="button" aria-pressed={tab === "rsvps"} onClick={() => setTab("rsvps")}><Database size={16} /> RSVPs</button>
            )}
          </nav>
          {notice && <p className={styles.notice} role="status">{notice}</p>}
          {tab === "start" ? <StudioQuickStart sample={sample} twoNames={twoNames} draft={draft} update={update} onDetails={() => setTab("details")} />
          : tab === "details" ? (
            <div className={styles.controls}>
              <p>Edit the details, then open the preview to check your invitation.</p>
              <div className={styles.fieldGrid}>
              {fields.filter(([key]) => key !== "name2" || twoNames).map(([key, label]) => (
                <label key={key} className="field" htmlFor={`studio-${key}`}>
                  {key === "name1" && twoNames ? "First name" : label}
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
              {sample.credits.length > 0 || draft.families ? <StudioFamilyFields sample={sample} config={config} draft={draft} update={update} /> : null}
              <StudioMusicFields sample={sample} config={config} draft={draft} update={update} />
              <StudioPhotoFields sample={sample} config={config} draft={draft} update={update} />
              <StudioVideoFields sample={sample} config={config} draft={draft} update={update} />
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
                schedule={config.schedule} twoNames={twoNames}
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
              <section className={styles.sharePreview} aria-label="How the link looks in WhatsApp">
                <span>How the link looks in WhatsApp</span>
                <div className={styles.shareCard}>
                  {/* The real link-preview image (templates/[key]/og), as WhatsApp shows it. */}
                  <img src={ogImage} width={1200} height={630} alt={`Link preview for ${title}`} />
                  <p><strong>{title} · You’re invited</strong><small>{SHARE_DESCRIPTION}</small></p>
                </div>
              </section>
              {saved && !saved.published ? <>
              <p className={styles.legendNote}>This invitation is a draft, so guests cannot open it yet. Publish it to share its own link.</p>
              <div className={styles.actions}>
                <button type="button" className={shared.primary} disabled={publishing} onClick={publishNow}>{publishing ? "Publishing…" : "Publish to share"}</button>
              </div>
              </> : !saved ? <>
              <p className={styles.legendNote}>To send this to guests, save your invitation and publish it. Guests then get its own link, with their name and ceremonies.</p>
              <div className={styles.actions}>
                {FEATURES.accounts && <button type="button" className={shared.primary} onClick={continueToDraft}>Save invitation</button>}
              </div>
              </> : <>
              <p className={styles.legendNote}>The message carries this guest’s own invitation link, with their name and ceremonies.</p>
              <div className={styles.actions}>
                <button type="button" className={shared.secondary} onClick={async () => {
                  try { await navigator.clipboard.writeText(shareText); setNotice("Message copied."); }
                  catch { setNotice("Clipboard unavailable. You can open the message in WhatsApp."); }
                }}>Copy message</button>
                <a className={shared.secondary} target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}>Open WhatsApp</a>
                {FEATURES.accounts && <button type="button" className={shared.primary} onClick={continueToDraft}>{saved ? "Save" : "Save invitation"}</button>}
              </div>
              </>}
            </div>
          ) : tab === "rsvps" ? (
            <div className={styles.controls}>
              {FEATURES.replies && <>
              <div className={styles.actions}><strong>Test RSVPs ({replies.length})</strong><span>Total guests {replies.reduce((total, reply) => total + reply.partySize, 0)}</span></div>
              {replies.length ? <ul className={styles.replies}>{replies.map((reply, index) => (
                <li key={index}><strong>{reply.name}</strong><span>{reply.attending ? `${reply.partySize} attending · ${reply.ceremonies.join(", ")}` : "Declined"}</span></li>
              ))}</ul> : <p className={styles.empty}>Send a sample RSVP in the phone preview to see it here.</p>}
              </>}
            </div>
          ) : (
            <div className={styles.controls}>
              {/* An illustrated design opens with its own painted opening; the plain openings of
                  older templates would throw its artwork away, so they are not offered here. */}
              <fieldset>
                <legend>Opening</legend>
                <div className={styles.effects}>
                  {(["mandapam", "none"] as const).map(value => (
                    <button key={value} type="button" aria-pressed={config.theme.opening === value} onClick={() => update("opening", value)}>
                      <strong>{value === "none" ? "Open directly" : openingOptions.mandapam[0]}</strong>
                      <small>{value === "none" ? "Guests go straight to the invitation." : openingOptions.mandapam[1]}</small>
                    </button>
                  ))}
                </div>
              </fieldset>
              {classicDesign ? (
                <fieldset>
                  <legend>Ink colour</legend>
                  <p className={styles.legendNote}>The colour your names, titles and ornaments are printed in.</p>
                  <div className={styles.effects}>
                    {Object.entries(CLASSIC_INKS).map(([key, ink]) => (
                      <button type="button" key={key} aria-pressed={(config.theme.ink ?? "maroon") === key} onClick={() => update("ink", key)}>
                        <span className={styles.swatches} aria-hidden="true"><i style={{ background: ink.ink }} /><i style={{ background: ink.gold }} /></span>
                        {ink.label}
                      </button>
                    ))}
                  </div>
                </fieldset>
              ) : (
                <fieldset>
                  <legend>Colour palette</legend>
                  <div className={styles.effects}>
                    {featuredPalettes.map(paletteButton)}
                  </div>
                  <details className={styles.more} open={!featuredPalettes.includes(config.theme.preset) || undefined}>
                    <summary>More palettes</summary>
                    <div className={styles.effects}>
                      {Object.keys(PRESETS).filter(key => !featuredPalettes.includes(key)).map(paletteButton)}
                    </div>
                  </details>
                </fieldset>
              )}
              {/* Classic stationery sets its own type (Playfair, Cormorant and a script for the names). */}
              {!classicDesign && (
                <label className="field" htmlFor="studio-font">
                  Typography
                  <select id="studio-font" value={draft.font ?? ""} onChange={event => update("font", event.target.value)}>
                    <option value="">Use palette typography</option>
                    {Object.entries(FONT_PAIRS).map(([key, pair]) => <option key={key} value={key}>{pair.label}</option>)}
                  </select>
                </label>
              )}
              {config.theme.opening === "mandapam" && (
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

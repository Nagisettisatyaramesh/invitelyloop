import { readAlternateLanguage } from "./alternate-language";
import { fromLocalInput } from "./format";
import { CLASSIC_INKS, FONT_PAIRS, PRESETS } from "./themes";
import { OPENINGS, type InviteConfig } from "./types";
import { readYouTube } from "./youtube";

export const draftKey = (key: string) => `invitely:template:${key}`;

export function googleMapsLink(value: string): string | undefined {
  if (!value.trim()) return "";
  if (value.length > 2048) return undefined;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:" || url.username || url.password || url.port) return undefined;
    const mapsPath = /^\/maps(?:\/|$)/.test(url.pathname);
    const googleHost = /^(?:www\.)?google\.(?:com|co\.in|co\.uk|ca|com\.au)$/.test(url.hostname);
    if (url.hostname === "maps.app.goo.gl" && url.pathname.length > 1 ||
        url.hostname === "goo.gl" && url.pathname.startsWith("/maps/") ||
        url.hostname === "maps.google.com" && (mapsPath || url.pathname === "/") ||
        googleHost && mapsPath) return url.href;
  } catch {
    return undefined;
  }
  return undefined;
}

export type QuickFunction = { id: string; title: string; time: string; venue: string };

function decodeDraftJson(value: unknown): unknown {
  try { return typeof value === "string" ? JSON.parse(value) : undefined; } catch { return undefined; }
}

export function quickFunctions(value: unknown): QuickFunction[] {
  const parsed = decodeDraftJson(value);
  if (!Array.isArray(parsed)) return [];
  const trim = (input: unknown, max: number) => typeof input === "string" ? input.slice(0, max) : "";
  return parsed.slice(0, 10).map((item, index) => ({
    id: typeof item?.id === "string" && /^[a-z0-9-]{1,48}$/.test(item.id) ? item.id : String(index),
    title: trim(item?.title, 120), time: trim(item?.time, 16), venue: trim(item?.venue, 160),
  }));
}

// The families' names (the invitation's credits: "Bride's family: Padma & Srinivas Rao"), kept in
// the draft as JSON. At most eight lines, each label and name clipped.
export type FamilyLine = { label: string; value: string };

export function familyLines(value: unknown): FamilyLine[] | null {
  const parsed = decodeDraftJson(value);
  if (!Array.isArray(parsed)) return null;
  const text = (input: unknown, max: number) => typeof input === "string" ? input.slice(0, max) : "";
  return parsed.slice(0, 8).map((line) => ({ label: text(line?.label, 60), value: text(line?.value, 160) }));
}

// The host's own photos, when they chose to add some ("photosOn" = "yes"). Only pictures
// uploaded to this site (/files/<random name>) are kept, at most twelve, with short captions.
export const MAX_PHOTOS = 12;
const UPLOADED = /^\/files\/[A-Za-z0-9]{24}\.(jpg|png|webp)$/;
export type StudioPhoto = { url: string; caption: string };

export function studioPhotos(value: unknown): StudioPhoto[] {
  const parsed = decodeDraftJson(value);
  if (!Array.isArray(parsed)) return [];
  return parsed
    .filter((p) => typeof p?.url === "string" && UPLOADED.test(p.url))
    .slice(0, MAX_PHOTOS)
    .map((p) => ({ url: p.url as string, caption: typeof p?.caption === "string" ? p.caption.slice(0, 120) : "" }));
}

// Music the host picked in the studio: none, the soft built-in tune, or a song from YouTube.
export const MUSIC_CHOICES = ["none", "synth", "youtube"] as const;

function musicFromDraft(config: InviteConfig, draft: Record<string, unknown>): InviteConfig["music"] {
  const choice = MUSIC_CHOICES.find((value) => value === draft.music);
  if (!choice) return config.music;
  if (choice !== "youtube") return { ...config.music, source: choice };
  const song = readYouTube(typeof draft.musicUrl === "string" ? draft.musicUrl : "");
  // Until a working link is pasted, the invitation keeps its current music.
  return song ? { ...config.music, source: "youtube", youtubeId: song.id, youtubeStart: song.start } : config.music;
}

function videoFromDraft(config: InviteConfig, draft: Record<string, unknown>): InviteConfig["extras"]["video"] {
  if (typeof draft.videoUrl !== "string") return config.extras.video;
  const video = readYouTube(draft.videoUrl);
  if (!video) return undefined;
  const title = typeof draft.videoTitle === "string" ? draft.videoTitle.trim().slice(0, 120) : "";
  return { youtubeId: video.id, title };
}

export function applyTemplateDraft(config: InviteConfig, input: unknown): InviteConfig {
  if (!input || typeof input !== "object") return config;
  const draft = input as Record<string, unknown>;
  const field = (key: string, fallback: string, max = 250) =>
    typeof draft[key] === "string" ? draft[key].trim().slice(0, max) : fallback;
  const toggle = (key: string, fallback = false) => typeof draft[key] === "string" ? draft[key] === "yes" : fallback;
  const preset = field("preset", config.theme.preset);
  const palette = Object.hasOwn(PRESETS, preset) ? PRESETS[preset] : undefined;
  const theme = palette && preset !== config.theme.preset
    ? { ...config.theme, preset, colors: palette.colors, fonts: palette.fonts, fireflies: palette.fireflies }
    : config.theme;
  const font = field("font", "");
  const fonts = Object.hasOwn(FONT_PAIRS, font) ? font as InviteConfig["theme"]["fonts"] : theme.fonts;
  const opening = OPENINGS.find(value => value === draft.opening) ?? theme.opening;
  const local = field("dateTime", "");
  const dateTime = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(local) && Number.isFinite(Date.parse(local))
    ? fromLocalInput(local, config.event.timezone)
    : config.event.dateTime;
  const venue = field("venue", config.venue.name);
  const city = field("city", config.event.city);
  const line1 = field("address", venue === config.venue.name ? config.venue.line1 : "");
  const line2 = typeof draft.city === "string" ? city : config.venue.line2;
  const locationChanged = venue !== config.venue.name || line1 !== config.venue.line1 || line2 !== config.venue.line2;
  const fallbackMap = locationChanged
    ? (venue || line1 ? `https://maps.google.com/?q=${encodeURIComponent([venue, line1, line2].filter(Boolean).join(", "))}` : "")
    : config.venue.mapsUrl;
  const unlock = field("unlockAt", "");
  const unlockAt = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(unlock) && Number.isFinite(Date.parse(unlock))
    ? fromLocalInput(unlock, config.event.timezone)
    : typeof draft.unlockAt === "string" ? "" : config.extras.unlockAt;
  const mode = (["form", "whatsapp", "both"] as const).find(value => value === draft.rsvpMode) ?? config.rsvp.mode;
  const map = typeof draft.mapsUrl === "string" ? googleMapsLink(draft.mapsUrl) : undefined;
  const addedFunctions = quickFunctions(draft.functions).flatMap(({ id, title, time, venue }) => {
    if (!title.trim()) return [];
    const start = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(time) && Number.isFinite(Date.parse(time))
      ? fromLocalInput(time, config.event.timezone)
      : "";
    return [{ key: `extra-${id}`, title: title.trim(), start, end: "", place: venue.trim(), dress: "", note: "" }];
  });
  const schedule = config.schedule.map((item, index) => index === Math.min(1, config.schedule.length - 1)
    ? { ...item, start: dateTime || item.start, end: dateTime !== config.event.dateTime ? "" : item.end, place: typeof draft.venue === "string" ? venue : item.place }
    : item);
  const alternateLanguage = typeof draft.alternateLanguage === "string"
    ? readAlternateLanguage(decodeDraftJson(draft.alternateLanguage))
    : config.extras.alternateLanguage;
  return {
    ...config,
    theme: { ...theme, opening, fonts, foil: toggle("foil", theme.foil),
      ink: typeof draft.ink === "string" && Object.hasOwn(CLASSIC_INKS, draft.ink) ? draft.ink : theme.ink },
    rsvp: {
      ...config.rsvp, mode, whatsapp: field("whatsapp", config.rsvp.whatsapp, 25).replace(/\D/g, ""),
      tickets: config.event.type === "corporate" && mode !== "whatsapp" && toggle("tickets", config.rsvp.tickets),
    },
    music: config.extras.birthdaySurprise && typeof draft.surpriseMusic === "string"
      ? { ...config.music, source: draft.surpriseMusic === "yes" ? "synth" : "none" }
      : musicFromDraft(config, draft),
    photos: draft.photosOn === "yes"
      ? studioPhotos(draft.photos).map((p) => (p.caption.trim() ? { url: p.url, caption: p.caption.trim() } : { url: p.url }))
      : draft.photosOn === "no" ? [] : config.photos,
    credits: (() => {
      const lines = familyLines(draft.families);
      return lines ? lines.filter((line) => line.label.trim() || line.value.trim()).map((line) => ({ label: line.label.trim(), value: line.value.trim() })) : config.credits;
    })(),
    extras: {
      ...config.extras, alternateLanguage, unlockAt, wishBook: toggle("wishBook", config.extras.wishBook),
      // UPI gifts are not offered in the studio: a design's own gift wording is not carried over.
      gift: { ...config.extras.gift, note: "", upiId: "", upiName: "" },
      video: videoFromDraft(config, draft),
    },
    event: { ...config.event, headline: field("headline", config.event.headline), dateTime, city },
    hosts: { ...config.hosts, subline: field("subline", config.hosts.subline) },
    story: field("story", config.story, 1500),
    texts: { ...config.texts, eyebrow: field("eyebrow", config.texts.eyebrow), sealText: field("sealText", config.texts.sealText, 12), crest: field("crest", config.texts.crest, 16) },
    venue: {
      ...config.venue, name: venue, line1, line2, mapsUrl: map ?? fallbackMap,
      embedMap: typeof draft.embedMap === "string" ? draft.embedMap === "yes" : config.venue.embedMap,
    },
    // The host's own functions replace the design's sample ceremonies; with none added (or none
    // named yet), the design's ceremonies stay.
    schedule: addedFunctions.length ? addedFunctions : schedule,
  };
}

// The studio's edits applied to a design, names included: what the visitor's own invitation
// looks like. Used by the studio's live preview and by a shared preview link.
export function previewFromDraft(sample: InviteConfig, draft: Record<string, string>): InviteConfig {
  const config = applyTemplateDraft(sample, draft);
  const name = (key: "name1" | "name2", max = 80) => typeof draft[key] === "string" ? draft[key].trim().slice(0, max) : undefined;
  return {
    ...config,
    hosts: { ...config.hosts, name1: name("name1") || sample.hosts.name1, name2: name("name2") ?? sample.hosts.name2 },
  };
}

// A draft travels inside a preview link as URL-safe base64 of its JSON, so a visitor can share
// their invitation before an account or a server exists. Reading is strict: size-capped, only
// string values, and everything then goes through applyTemplateDraft's own checks.
const MAX_SHARED_DRAFT = 8000;

export function encodeDraft(draft: Record<string, string>): string {
  const bytes = new TextEncoder().encode(JSON.stringify(draft));
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeDraft(value: unknown): Record<string, string> | null {
  if (typeof value !== "string" || !value || value.length > MAX_SHARED_DRAFT || !/^[A-Za-z0-9_-]+$/.test(value)) return null;
  try {
    const binary = atob(value.replace(/-/g, "+").replace(/_/g, "/"));
    const json = new TextDecoder().decode(Uint8Array.from(binary, (c) => c.charCodeAt(0)));
    const data = JSON.parse(json);
    if (!data || typeof data !== "object" || Array.isArray(data)) return null;
    return Object.fromEntries(Object.entries(data).filter((entry): entry is [string, string] => typeof entry[1] === "string").slice(0, 60));
  } catch {
    return null;
  }
}

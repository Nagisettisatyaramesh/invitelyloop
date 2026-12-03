import { readAlternateLanguage } from "./alternate-language";
// Building a new invitation config and filling in what an older or partial one lacks.
// This needs every language's interface text, so it is used on the server and in the
// editor, never by the guest-facing invitation.
import { OPENINGS, type EventType, type InviteConfig, type Opening } from "./types";
import { mandapamArtwork, uploadedArtwork } from "./mandapam-artwork";
import { labelsFor, type Labels } from "./i18n";
import { tradition as findTradition, traditionsFor } from "./traditions";
import { PRESETS } from "./themes";

type TypeDefaults = {
  preset: string;
  headline: string;
  eyebrow: string;
  storyLabel: string;
  schedule: { key: string; title: string }[];
  credits: { label: string; value: string }[];
  tickets: boolean;
  askCompany: boolean;
  maxParty: number;
};

const TYPE_DEFAULTS: Record<EventType, TypeDefaults> = {
  wedding: {
    preset: "midnight",
    headline: "invite you to their wedding",
    eyebrow: "Together with their families",
    storyLabel: "How it started",
    schedule: [
      { key: "mehendi", title: "Mehendi & Haldi" },
      { key: "wedding", title: "The Wedding" },
      { key: "reception", title: "Reception" },
    ],
    credits: [
      { label: "Daughter of", value: "" },
      { label: "Son of", value: "" },
    ],
    tickets: false,
    askCompany: false,
    maxParty: 6,
  },
  engagement: {
    preset: "rose",
    headline: "invite you to their engagement",
    eyebrow: "With the blessings of their families",
    storyLabel: "How it started",
    schedule: [{ key: "engagement", title: "The Engagement" }],
    credits: [
      { label: "Daughter of", value: "" },
      { label: "Son of", value: "" },
    ],
    tickets: false,
    askCompany: false,
    maxParty: 6,
  },
  housewarming: {
    preset: "kasavu",
    headline: "invite you to their new home",
    eyebrow: "A new address",
    storyLabel: "About the house",
    schedule: [
      { key: "pooja", title: "Griha Pravesham" },
      { key: "lunch", title: "Lunch" },
    ],
    credits: [{ label: "Hosted by", value: "" }],
    tickets: false,
    askCompany: false,
    maxParty: 8,
  },
  birthday: {
    preset: "confetti",
    headline: "and you are invited to celebrate",
    eyebrow: "Save the date",
    storyLabel: "About the day",
    schedule: [{ key: "party", title: "The Party" }],
    credits: [{ label: "Hosted by", value: "" }],
    tickets: false,
    askCompany: false,
    maxParty: 6,
  },
  corporate: {
    preset: "slate",
    headline: "invites you to",
    eyebrow: "You are invited",
    storyLabel: "About the event",
    schedule: [
      { key: "registration", title: "Registration & coffee" },
      { key: "keynote", title: "Keynote" },
      { key: "networking", title: "Networking dinner" },
    ],
    credits: [{ label: "Organised by", value: "" }],
    tickets: true,
    askCompany: true,
    maxParty: 1,
  },
};

// English wording that suits some occasions better than the wedding defaults.
const TYPE_LABELS: Partial<Record<EventType, Partial<Labels>>> = {
  corporate: { scheduleMany: "The schedule", accept: "I'll be there", decline: "Can't make it", anythingElsePlaceholder: "Dietary needs, access needs, questions for the organisers" },
  birthday: { anythingElsePlaceholder: "Allergies, access needs, anything else" },
};

export type ConfigOptions = { tradition?: string; language?: string; timezone?: string };

export function defaultConfig(type: EventType, name1 = "", name2 = "", opts: ConfigOptions = {}): InviteConfig {
  const t = TYPE_DEFAULTS[type];
  const preset = PRESETS[t.preset];
  const language = opts.language || "en";
  const timezone = opts.timezone || "Asia/Kolkata";
  const trad = findTradition(opts.tradition || "") ?? traditionsFor(type)[0];
  const schedule = (trad?.schedule ?? t.schedule).map((s) => ({ key: s.key, title: s.title, start: "", end: "", place: "", dress: "", note: s.note ?? "" }));
  const credits = (trad?.credits ?? t.credits).map((c) => ({ ...c }));
  return {
    hosts: { name1, name2, subline: "", nameTranslit: "" },
    event: { type, tradition: trad?.key ?? "", language, timezone, headline: trad?.headline ?? t.headline, dateTime: "", city: "" },
    labels: { ...labelsFor(language), ...(language === "en" ? TYPE_LABELS[type] : {}) },
    venue: { name: "", line1: "", line2: "", mapsUrl: "", directions: "", stay: "", embedMap: true },
    schedule,
    story: "",
    storyLabel: t.storyLabel,
    photos: [],
    heroPhoto: "",
    credits,
    // Default to a plain yes/no plus a single headcount. The adults/children/infants
    // breakdown is opt-in from the RSVP tab - most guests won't fill in more than that.
    rsvp: { enabled: type === "corporate", mode: "both", whatsapp: "", email: "", deadline: "", tickets: t.tickets, askCompany: t.askCompany, maxParty: t.maxParty, askChildren: false },
    theme: { preset: t.preset, colors: preset.colors, fonts: preset.fonts, fireflies: preset.fireflies, frame: false, ornament: "none", background: "flat", dateStyle: "stacked", titleStyle: "default", scene: "none", photo: "none", photoUrl: "", photoOpacity: 55, photoScrim: "dark", watercolor: "none", bigAmpersand: false, opening: "envelope", openingArt: "temple", layout: "invitation" },
    music: { source: type === "corporate" ? "none" : "synth", url: "", youtubeId: "", youtubeStart: 0, credit: "" },
    texts: { eyebrow: trad?.eyebrow ?? t.eyebrow, footerNote: "", sealText: "", crest: "", titleLead: "", title: "", titleJoin: "", verse: "", verseSource: "", dateTranslit: "", tagline: "", signature: "", dayNote: "" },
    extras: {
      announcement: "",
      livestream: { url: "", label: "Watch live" },
      gift: { title: "Blessings & gifts", note: "", upiId: "", upiName: "" },
      hashtag: "",
      faq: [],
      party: [],
      hotels: [],
      travel: "",
      chapters: [],
      contacts: [],
    },
  };
}

// Fills any fields a stored config is missing (older rows, partial saves).
// Links a guest can tap: only web addresses (never javascript: or data: ones).
const webLink = (value: unknown) => (typeof value === "string" && /^https?:\/\/\S+$/i.test(value.trim()) ? value.trim() : "");

// Only an 11-character YouTube id and a short title are kept.
function readVideo(raw: unknown): InviteConfig["extras"]["video"] {
  const v = raw && typeof raw === "object" ? raw as Record<string, unknown> : {};
  const youtubeId = typeof v.youtubeId === "string" && /^[A-Za-z0-9_-]{11}$/.test(v.youtubeId) ? v.youtubeId : "";
  return youtubeId ? { youtubeId, title: typeof v.title === "string" ? v.title.slice(0, 120) : "" } : undefined;
}

export function normalizeConfig(raw: unknown, type: EventType = "wedding"): InviteConfig {
  const r = (raw && typeof raw === "object" ? raw : {}) as Partial<InviteConfig>;
  const language = r.event?.language === "ml" ? "en" : r.event?.language || "en";
  const savedLabels = r.labels ?? {};
  const labels = r.event?.language === "ml"
    ? Object.fromEntries(Object.entries(savedLabels).filter(([, text]) => typeof text === "string" && !/[\u0D00-\u0D7F]/u.test(text)))
    : savedLabels;
  const d = defaultConfig(type, "", "", { tradition: r.event?.tradition, language, timezone: r.event?.timezone });
  return {
    hosts: { ...d.hosts, ...(r.hosts ?? {}) },
    event: { ...d.event, ...(r.event ?? {}), type, language },
    labels: { ...d.labels, ...labels },
    venue: { ...d.venue, ...(r.venue ?? {}), mapsUrl: webLink(r.venue?.mapsUrl ?? d.venue.mapsUrl) },
    schedule: Array.isArray(r.schedule) ? r.schedule.map((item) => ({ ...item, mapsUrl: webLink(item?.mapsUrl) })) : d.schedule,
    story: r.story ?? d.story,
    storyLabel: r.storyLabel ?? d.storyLabel,
    photos: Array.isArray(r.photos) ? r.photos : d.photos,
    heroPhoto: r.heroPhoto ?? d.heroPhoto,
    credits: Array.isArray(r.credits) ? r.credits : d.credits,
    // QR tickets are a corporate-event feature; every other event type just collects replies.
    // Invitations saved before replies became optional keep collecting them.
    rsvp: { ...d.rsvp, ...(r.rsvp ?? {}), enabled: r.rsvp?.enabled ?? (r.rsvp ? true : d.rsvp.enabled), tickets: type === "corporate" && (r.rsvp?.tickets ?? d.rsvp.tickets) },
    theme: { ...d.theme, ...(r.theme ?? {}), opening: (OPENINGS as readonly string[]).includes(r.theme?.opening as string) ? (r.theme!.opening as Opening) : "envelope", foil: r.theme?.foil === true, openingArt: mandapamArtwork(r.theme?.openingArt), openingArtUrl: uploadedArtwork(r.theme?.openingArtUrl), colors: { ...d.theme.colors, ...(r.theme?.colors ?? {}) } },
    music: { ...d.music, ...(r.music ?? {}) },
    texts: { ...d.texts, ...(r.texts ?? {}) },
    extras: {
      announcement: r.extras?.announcement ?? d.extras.announcement,
      livestream: { ...d.extras.livestream, ...(r.extras?.livestream ?? {}) },
      gift: { ...d.extras.gift, ...(r.extras?.gift ?? {}) },
      hashtag: r.extras?.hashtag ?? d.extras.hashtag,
      faq: Array.isArray(r.extras?.faq) ? r.extras!.faq : d.extras.faq,
      party: Array.isArray(r.extras?.party) ? r.extras!.party : d.extras.party,
      hotels: Array.isArray(r.extras?.hotels) ? r.extras!.hotels : d.extras.hotels,
      travel: r.extras?.travel ?? d.extras.travel,
      chapters: Array.isArray(r.extras?.chapters) ? r.extras!.chapters : d.extras.chapters,
      contacts: Array.isArray(r.extras?.contacts) ? r.extras!.contacts : d.extras.contacts,
      wishBook: r.extras?.wishBook === true,
      alternateLanguage: readAlternateLanguage(r.extras?.alternateLanguage),
      birthdaySurprise: type === "birthday" && r.extras?.birthdaySurprise === true,
      unlockAt: typeof r.extras?.unlockAt === "string" && !Number.isNaN(Date.parse(r.extras.unlockAt)) ? r.extras.unlockAt : "",
      video: readVideo(r.extras?.video),
    },
  };
}


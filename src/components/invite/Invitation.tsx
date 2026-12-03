"use client";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useCallback } from "react";
import type { InviteConfig, PreviewRsvp, ScheduleItem } from "@/lib/types";
import { artworkSrc, SCENE_LAYOUTS } from "@/lib/mandapam-artwork";
import { ceremonyOf, PAINTED_SCENES } from "@/lib/painted-scenes";
import { PaintedScene } from "./PaintedScene";
import { BirthdaySurprise } from "./BirthdaySurprise";
import { BACKGROUNDS, CLASSIC_INKS, FONT_PAIRS, displayTitle, fontsHref, sealText } from "@/lib/themes";
import { language, fill } from "@/lib/languages";
import { calendarUrl, formalDate, formalTime, icsHref, dateParts as dateP, dayLabel, longDate, numericDate, shortDate, timeLabel, tzShort } from "@/lib/format";
import { createMusic, type MusicControl } from "./music";
import { Fireflies } from "./Fireflies";
import { Gate } from "./Gate";
import { SurpriseLock } from "./Reveals";
import { WishBook } from "./WishBook";
import { Countdown } from "./Countdown";
import { RsvpForm } from "./RsvpForm";
import { UpiGift } from "./UpiGift";
import { FEATURES } from "@/lib/features";
import { eventArt, eventIcon } from "./eventIcons";
import { Icon } from "@/components/icons/Icon";
import { EVENT_TYPES } from "@/lib/types";
import { Corner, Divider, FrameFlourish, Mandap, Motif, VINES, VINES_MIRRORED, WildflowerSide } from "./Ornaments";
import { Scene } from "./Scene";
import { SiteNav } from "./SiteNav";
import { PHOTOS } from "@/lib/photos";
import { PhotoBackdrop } from "./PhotoBackdrop";
import { Watercolor } from "./Watercolor";
import mandapam from "./mandapam.module.css";
import { Baby, Bike, Bus, CalendarHeart, Car, ChevronDown, ChevronLeft, ChevronRight, MapPin, Phone, Shirt, TrainFront, UserRound, WineOff, X } from "lucide-react";
import { PhotoSlider } from "./PhotoSlider";
import { DayNote } from "./DayNote";
import { BRAND } from "@/lib/brand";

type Props = {
  onPreviewRsvp?: (reply: PreviewRsvp) => void;
  config: InviteConfig;
  slug: string;
  guest?: { name: string; token: string; events?: string[] } | null;
  preview?: boolean;
};

// "Venue · City" on one line, or on a phone one part per line with no separator, so a dot is
// never left hanging at the start or end of a line.
function Joined({ parts }: { parts: string[] }) {
  return (
    <>
      {parts.filter(Boolean).map((part, i) => (
        <span key={part} className="max-sm:block">
          {i > 0 && <span aria-hidden="true" className="max-sm:hidden">&nbsp;·&nbsp;</span>}
          {part}
        </span>
      ))}
    </>
  );
}

// "Padma & Srinivas Rao" may break only before the "&", so each person's name stays whole
// ("Padma" / "& Srinivas Rao"). A name too long for one line keeps its normal spaces.
function pairLine(value: string) {
  if (!value.includes(" & ")) return value;
  return value
    .split(" & ")
    .map((name) => (name.length <= 18 ? name.replace(/ /g, "\u00a0") : name))
    .join(" &\u00a0");
}

// A phone number that may break only after its country code ("+91" / "98765 43210").
function PhoneNumber({ number }: { number: string }) {
  const m = number.trim().match(/^(\+\d{1,3})\s+(.+)$/);
  if (!m) return <span className="whitespace-nowrap">{number}</span>;
  return (
    <>
      {m[1]} <span className="whitespace-nowrap">{m[2]}</span>
    </>
  );
}

// The venue's address lines without repeats: hosts often write the city in both lines
// ("Gandipet, Hyderabad" then "Hyderabad"), which reads as a mistake on the invitation.
function addressLines(line1: string, line2: string) {
  const a = line1.trim();
  const b = line2.trim();
  if (a && b && a.toLowerCase().includes(b.toLowerCase())) return [a];
  if (a && b && b.toLowerCase().includes(a.toLowerCase())) return [b];
  return [a, b].filter(Boolean);
}

// What the embedded map searches for. The address finds the right neighbourhood reliably;
// a venue name alone can match businesses with similar names in other cities, so it is used
// only when there is no address. "Open in Maps" takes guests to the exact place.
function mapQuery(name: string, line1: string, line2: string) {
  const lines = addressLines(line1, line2);
  return (lines.length ? lines : [name.trim()]).join(", ");
}

// A place in the opening sequence of the first page (see .seq in globals.css). Weddings follow
// their own timeline (seconds after the opening starts to dissolve): the ornament, the blessing,
// the names turning in one after the other, the tagline, the date, then the rest. The names
// begin as the opening clears and the date follows them, so the first page is never empty.
const GRAND_AT = [0.3, 0.45, 0.7, 1.75, 2.05, 2.35, 2.6];
const GRAND_MOVE = ["inv-rise .9s", "inv-lift .75s", "inv-lift .75s", "inv-lift .65s", "inv-settle .6s", "inv-lift .8s", "inv-lift .8s"];
const seqAt = (n: number) => ({ "--seq": n, "--at": `${GRAND_AT[n]}s`, "--move": GRAND_MOVE[n] }) as React.CSSProperties;

function Section({ id, children, className = "" }: { id: string; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} className={`mx-auto w-full max-w-5xl px-5 sm:px-8 ${className}`}>
      {children}
    </section>
  );
}

// The music control: a speaker whose sound waves breathe while music plays, crossed out when
// muted. Solid paper, so the invitation's frame and ornaments never show through it. On phones
// it is icon-only, kept small to stay clear of each section's centred button.
// On a painting's clear band (SCENE_LAYOUTS) the invitation must fit between the drawing at the
// top and the drawing at the foot, whatever the host wrote and however short the phone: the card
// measures itself and fits: the display pieces (data-fit) shrink first, the reading text last.
function SceneFit({ on, children }: { on: boolean; children: React.ReactNode }) {
  const card = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = card.current;
    if (!on || !el) return;
    const fit = () => {
      const top = el.parentElement;
      if (!top) return;
      el.style.zoom = "1";
      el.style.setProperty("--fit", "1");
      el.style.setProperty("--fit-names", "1");
      const cs = getComputedStyle(el);
      const band = (parseFloat(cs.getPropertyValue("--clear-bottom")) - parseFloat(cs.getPropertyValue("--clear-top"))) * parseFloat(getComputedStyle(top).minHeight) - 20;
      const tall = () => el.getBoundingClientRect().height > band;
      if (!(band > 0) || !tall()) return;
      // The names (to 72%, so they still lead), the big date and the ornament (to half) shrink first, so the words
      // guests read stay full size; the gaps close up with them.
      let low = .5, high = 1;
      for (let i = 0; i < 7; i++) {
        const mid = (low + high) / 2;
        el.style.setProperty("--fit", String(mid));
        el.style.setProperty("--fit-names", String(Math.max(.72, mid)));
        if (tall()) high = mid; else low = mid;
      }
      el.style.setProperty("--fit", String(low));
      el.style.setProperty("--fit-names", String(Math.max(.72, low)));
      // Still too tall (a very long wording on a very short phone): the whole card scales.
      if (tall()) el.style.zoom = String(Math.max(.75, band / el.getBoundingClientRect().height));
    };
    fit();
    void document.fonts?.ready.then(fit);
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  });
  return on ? <div ref={card} className="scene-card">{children}</div> : <>{children}</>;
}

function MusicToggle({ playing, onToggle, on, off }: { playing: boolean; onToggle: () => void; on: string; off: string }) {
  // Fixed bottom-right, clear of the phone's home bar: a round speaker button on phones, a pill
  // with its label ("Music on") on wider screens.
  const place = "music-toggle fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 z-40 flex h-11 w-11 items-center justify-center gap-2.5 rounded-full border transition-transform hover:scale-[1.03] sm:bottom-9 sm:right-9 sm:w-auto sm:pe-4 sm:ps-3.5";
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={playing}
      aria-label={playing ? off : on}
      className={place}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M11 5 6 9H3v6h3l5 4V5z" fill="currentColor" fillOpacity="0.18" />
        {playing ? (
          <>
            <path className="music-wave" d="M15.5 8.6a4.8 4.8 0 0 1 0 6.8" />
            <path className="music-wave music-wave-far" d="M18.6 5.7a9 9 0 0 1 0 12.6" />
          </>
        ) : (
          <path d="m16 9.5 5 5m0-5-5 5" />
        )}
      </svg>
      <span className="hidden text-[0.85rem] font-medium sm:inline">{playing ? on : off}</span>
    </button>
  );
}

// Wording for the small tiles on each ceremony. Falls back to English.
const TILE_WORDS: Record<string, { kids: string; welcome: string; adults: string; dry: string; contact: string; officiant: string }> = {
  en: { kids: "Kids", welcome: "Children are welcome", adults: "Adults only", dry: "No alcohol served", contact: "Contact", officiant: "Officiant" },
  hi: { kids: "बच्चे", welcome: "बच्चों का स्वागत है", adults: "केवल वयस्कों के लिए", dry: "शराब नहीं परोसी जाएगी", contact: "संपर्क", officiant: "Officiant" },
  ta: { kids: "குழந்தைகள்", welcome: "குழந்தைகளுக்கு வரவேற்பு", adults: "பெரியவர்களுக்கு மட்டும்", dry: "மதுபானம் இல்லை", contact: "தொடர்புக்கு", officiant: "Officiant" },
  ar: { kids: "الأطفال", welcome: "الأطفال مرحب بهم", adults: "للبالغين فقط", dry: "بدون كحول", contact: "للتواصل", officiant: "Officiant" },
  es: { kids: "Niños", welcome: "Niños bienvenidos", adults: "Solo adultos", dry: "Sin alcohol", contact: "Contacto", officiant: "Oficiante" },
  fr: { kids: "Enfants", welcome: "Enfants bienvenus", adults: "Adultes uniquement", dry: "Sans alcool", contact: "Contact", officiant: "Officiant" },
};

// Google's map embed is about half a megabyte of scripts, so it loads only when a guest asks for it.
function MapEmbed({ title, query, label, className }: { title: string; query: string; label: string; className: string }) {
  const [shown, setShown] = useState(false);
  if (!shown) {
    return (
      <button type="button" onClick={() => setShown(true)} className={`${className} map-placeholder`}>
        <MapPin size={22} strokeWidth={1.6} aria-hidden="true" />
        <span className="label">{label}</span>
      </button>
    );
  }
  return <iframe title={title} src={`https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`} referrerPolicy="no-referrer-when-downgrade" className={className} />;
}

function Tile({ icon: Icon, label, children, illustrated }: { icon: React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }>; label: string; children: React.ReactNode; illustrated?: boolean }) {
  return (
    <div className={`flex items-start gap-3 ${illustrated ? mandapam.eventTile : ""}`}>
      <Icon size={18} strokeWidth={1.5} className="accent mt-0.5 shrink-0" aria-hidden="true" />
      <div className="min-w-0">
        <p className="label">
          {label}
        </p>
        <div className="mt-1 text-[0.95rem] leading-snug">{children}</div>
      </div>
    </div>
  );
}

// A birthday surprise is its own experience (open the gift, blow out the candles, read the
// letter); every other invitation is the page below.
export function Invitation(props: Props) {
  return props.config.extras.birthdaySurprise
    ? <BirthdaySurprise config={props.config} preview={props.preview} />
    : <InvitationContent {...props} />;
}

function InvitationContent({ config, slug, guest, preview, onPreviewRsvp }: Props) {
  const c = config;
  const L = c.labels;
  const lang = language(c.event.language);
  const tz = c.event.timezone || "Asia/Kolkata";
  const loc = lang.locale;
  const fonts = FONT_PAIRS[c.theme.fonts] ?? FONT_PAIRS["bodoni-jost"];
  // A script font (such as Devanagari or Arabic) is added as a fallback so the
  // chosen display face still shows for Latin text.
  const scriptFallback = lang.script ? `, "${lang.script.family}"` : "";
  const vars = {
    "--mandapam-artwork": `url("${artworkSrc(c.theme)}")`,
    "--inv-bg": c.theme.colors.bg,
    "--inv-bg-deep": c.theme.colors.bgDeep,
    "--inv-ink": c.theme.colors.ink,
    "--inv-ink-dim": c.theme.colors.inkDim,
    "--inv-accent": c.theme.colors.accent,
    "--inv-accent-deep": c.theme.colors.accentDeep,
    "--inv-display": fonts.display.replace(/,/, `${scriptFallback},`),
    "--inv-body": fonts.body.replace(/,/, `${scriptFallback},`),
  } as React.CSSProperties;
  const fontHref = fontsHref(c.theme.fonts, lang.script?.google);
  const scale: "grand" | "simple" = c.event.type === "wedding" || c.event.type === "engagement" ? "grand" : "simple";
  const classic = c.theme.opening === "mandapam" && c.theme.layout !== "website" && scale === "grand";
  // A painted scene: the artwork in layers that build in on opening and change for each ceremony.
  const painted = c.theme.opening === "mandapam" && c.theme.layout !== "website" && !c.theme.openingArtUrl ? PAINTED_SCENES[c.theme.openingArt] : undefined;
  // Weddings and engagements are set like a classic printed invitation: maroon and gold on
  // warm paper, Playfair Display for headings, Cormorant Garamond for text, script names.
  // The opening paints the same sky as the scene, so it covers the page on its own.
  if (painted) Object.assign(vars, { "--painted-backdrop": `url("${painted.backdrop}")` });
  if (classic) {
    Object.assign(vars, {
      "--inv-bg": "#fdf8f3",
      "--inv-bg-deep": "#f5eee6",
      "--inv-ink": "#2c1810",
      "--inv-ink-dim": "#6e5649",
      "--inv-accent": "#c9a227",
      "--inv-accent-deep": "#6b1c23",
      "--inv-display": `"Playfair Display"${scriptFallback}, Georgia, serif`,
      "--inv-body": `"Cormorant Garamond"${scriptFallback}, Georgia, serif`,
      "--inv-script": `"Great Vibes"${scriptFallback}, "Playfair Display", cursive`,
    });
    // The host's ink colour for the printed card (maroon and gold unless they chose another).
    const ink = c.theme.ink ? CLASSIC_INKS[c.theme.ink] : undefined;
    if (ink) Object.assign(vars, { "--inv-accent-deep": ink.ink, "--inv-accent": ink.gold, "--cl-maroon": ink.ink, "--cl-label": ink.label2, "--cl-gold": ink.gold, "--cl-line": `${ink.gold}2e` });
  }

  // Music control, rebuilt when the source changes (the preview edits it live).
  const music = useRef<MusicControl | null>(null);
  const [playing, setPlaying] = useState(false);
  // The section in view, so the plan and venue links can show where the guest is.
  const [currentSection, setCurrentSection] = useState<"schedule" | "venue" | "rsvp" | null>(null);
  const [zoom, setZoom] = useState<number | null>(null);
  const [revealOpened, setRevealOpened] = useState(false);
  // Motion: weddings and engagements are choreographed slowly; one-day occasions stay brief.
  // The sequence state hides nothing until this script has armed it ("armed"), so server HTML,
  // a slow phone or a script error never shows a blank invitation.
  const [sequence, setSequence] = useState<"off" | "armed" | "play" | "done">("off");
  const [unlocked, setUnlocked] = useState(false);
  // In the studio's preview a design change (colour, font, foil) shows the finished page at once,
  // without the opening or the names writing in, so each click is visible immediately.
  useEffect(() => {
    if (window.parent === window) return;
    const onMessage = (event: MessageEvent) => {
      if (event.origin === window.location.origin && event.data?.type === "invite-show-page") {
        window.setTimeout(() => setSequence("done"), 0); // after the opening has handed over
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);
  const unlock = useCallback(() => setUnlocked(true), []);
  const heading = useRef<HTMLHeadingElement>(null);
  const musicKey = `${c.music.source}|${c.music.url}|${c.music.youtubeId}|${c.music.youtubeStart}`;
  useEffect(() => {
    const wasPlaying = music.current?.playing() ?? false;
    music.current?.destroy();
    music.current = createMusic(c.music);
    if (wasPlaying) music.current.play();
    else setPlaying(false);
    return () => {
      music.current?.destroy();
      music.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [musicKey]);

  const start = () => {
    if (c.music.source === "none") return;
    music.current?.play();
    setPlaying(true);
  };
  const toggle = () => {
    const m = music.current;
    if (!m) return;
    if (m.playing()) {
      m.pause();
      setPlaying(false);
    } else {
      m.play();
      setPlaying(true);
    }
  };

  const website = c.theme.layout === "website";
  const hasGate = !website && c.theme.opening !== "none";
  const illustrated = !website && c.theme.opening === "mandapam";
  // The opening's paintings are announced by the server page: src/lib/first-screen.tsx.
  const focusedReveal = !website && c.theme.opening !== "envelope" && c.theme.opening !== "none";

  useEffect(() => {
    if (focusedReveal && revealOpened) heading.current?.focus({ preventScroll: true });
  }, [focusedReveal, revealOpened]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return; // everything simply shows
    if (!hasGate) {
      setSequence("play");
      return;
    }
    setSequence("armed");
    // Failsafe: if no opening is on screen to start the sequence, play it anyway.
    const id = window.setTimeout(() => {
      if (!document.querySelector("[data-invite-opening]")) setSequence((s) => (s === "armed" ? "play" : s));
    }, 1500);
    return () => window.clearTimeout(id);
    // Once per mount: typing in the editor must not replay the opening sequence.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (sequence !== "play") return;
    // After the first page has played, nothing is held back any more.
    const id = window.setTimeout(() => setSequence("done"), scale === "grand" ? 4200 : 1900);
    return () => window.clearTimeout(id);
  }, [sequence, scale]);
  const customPhotoFile = c.theme.photo === "custom" ? c.theme.photoUrl : "";
  const heroImage = c.heroPhoto || customPhotoFile || (c.theme.photo && c.theme.photo !== "none" && c.theme.photo !== "custom" ? PHOTOS[c.theme.photo].file : "");
  const scene = c.theme.scene && c.theme.scene !== "none" ? c.theme.scene : null;
  const photoOn = !website && !scene && c.theme.photo && c.theme.photo !== "none" && (c.theme.photo !== "custom" || !!c.theme.photoUrl);
  const photoBackdrop = !photoOn
    ? null
    : c.theme.photo === "custom"
      ? { file: c.theme.photoUrl, tint: `rgba(${c.theme.photoScrim === "dark" ? "10,8,6" : "255,252,245"}, ${c.theme.photoOpacity / 100})`, position: "center" }
      : { file: PHOTOS[c.theme.photo as Exclude<typeof c.theme.photo, "none" | "custom">].file, tint: PHOTOS[c.theme.photo as Exclude<typeof c.theme.photo, "none" | "custom">].tint, position: PHOTOS[c.theme.photo as Exclude<typeof c.theme.photo, "none" | "custom">].position };
  const wash = !scene && !photoOn && c.theme.watercolor && c.theme.watercolor !== "none" ? c.theme.watercolor : null;
  const bgCss = scene || photoOn || wash ? "" : BACKGROUNDS[c.theme.background]?.css ?? "";
  const garden = c.theme.ornament === "garden";
  const wild = c.theme.ornament === "wildflower";
  const dateParts = dateP(c.event.dateTime, tz, loc);
  const title = displayTitle(c) || "Your names";
  const dateLong = longDate(c.event.dateTime, tz, loc);
  const hasMusic = c.music.source !== "none";
  const invitedKeys = guest?.events && guest.events.length ? new Set(guest.events) : null;
  const schedule = invitedKeys ? c.schedule.filter((e) => invitedKeys.has(e.key)) : c.schedule;
  const mainEvent = schedule[0];
  const dateLine = useMemo(
    () => shortDate(c.event.dateTime, tz, loc) || dayLabel(mainEvent?.start ?? "", tz, loc),
    [c.event.dateTime, mainEvent?.start, tz, loc],
  );
  const visibleCredits = c.credits.filter((k) => k.value);
  const hasStory = Boolean(c.story || c.extras.chapters.length > 0);
  const hasSchedule = schedule.length > 0;
  // A venue section needs a name or an address; a bare map link is covered by Directions at the top.
  const hasVenue = Boolean(c.venue.name || c.venue.line1);
  const hasDetails = Boolean(
    hasVenue ||
    c.extras.hotels.length > 0 ||
    c.extras.travel.trim() ||
    c.extras.faq.length > 0 ||
    c.extras.party.length > 0 ||
    /^https?:\/\//i.test(c.extras.livestream.url.trim()) ||
    Boolean(c.extras.video?.youtubeId) ||
    c.photos.length > 0 ||
    c.texts.tagline.trim()
  );

  // Ordered chapters so guests uncover the invitation progressively instead of seeing a wall of text at once.
  const chapters = useMemo(() => {
    const list: { key: "cover" | "story" | "schedule" | "details" | "rsvp"; anchor: string; label: string }[] = [
      { key: "cover", anchor: "top", label: "Invitation" },
    ];
    if (hasStory) list.push({ key: "story", anchor: "story", label: c.storyLabel || "Our story" });
    if (hasSchedule) list.push({ key: "schedule", anchor: "schedule", label: schedule.length > 1 ? L.scheduleMany : L.scheduleOne });
    if (hasDetails) {
      const anchor = hasVenue ? "venue" : c.photos.length ? "photos" : c.extras.hotels.length ? "stay" : "travel";
      list.push({ key: "details", anchor, label: hasVenue ? L.venue : L.moments });
    }
    if (FEATURES.replies) list.push({ key: "rsvp", anchor: "rsvp", label: c.rsvp.enabled ? L.rsvp : L.blessingsShort });
    return list;
  }, [hasStory, hasSchedule, hasDetails, c.storyLabel, hasVenue, c.photos.length, c.extras.hotels.length, schedule.length, L.scheduleMany, L.scheduleOne, L.venue, L.moments, L.rsvp, L.blessingsShort, c.rsvp.enabled]);

  const progressive = false;
  const [revealedStep, setRevealedStep] = useState(0);

  const chapterIndex = (key: "cover" | "story" | "schedule" | "details" | "rsvp") =>
    chapters.findIndex((ch) => ch.key === key);

  const isVisible = (key: "cover" | "story" | "schedule" | "details" | "rsvp") => {
    if (!progressive) return true;
    const idx = chapterIndex(key);
    return idx !== -1 && idx <= revealedStep;
  };

  const revealTo = (targetIndex: number, anchor?: string) => {
    const clamped = Math.min(chapters.length - 1, Math.max(0, targetIndex));
    setRevealedStep((prev) => Math.max(prev, clamped));
    if (anchor) {
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          document.getElementById(anchor)?.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      });
    }
  };

  useEffect(() => {
    const ids = ["schedule", "venue", "rsvp"] as const;
    const els = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => Boolean(el));
    if (!els.length) return;
    const watcher = new IntersectionObserver(
      (entries) => {
        const seen = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (seen) setCurrentSection(seen.target.id as (typeof ids)[number]);
      },
      { rootMargin: "-35% 0px -55% 0px" },
    );
    els.forEach((el) => watcher.observe(el));
    return () => watcher.disconnect();
  }, [revealedStep]);

  // Each part of each later section settles in the first time it comes into view; parts that
  // arrive together follow one another in reading order. Re-run when chapters are revealed.
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (sequence !== "play" && sequence !== "done") return;
    const el = root.current;
    if (!el) return;
    const items: HTMLElement[] = [];
    el.querySelectorAll<HTMLElement>("main section:not(#top)").forEach((section) => {
      for (const child of Array.from(section.children) as HTMLElement[]) {
        if (child.tagName === "OL" || child.tagName === "UL") items.push(...(Array.from(child.children) as HTMLElement[]));
        else items.push(child);
      }
    });
    const pending = items.filter((item) => item.dataset.rv !== "in");
    pending.forEach((item) => (item.dataset.rv = "wait"));
    const step = scale === "grand" ? 140 : 60;
    const watcher = new IntersectionObserver(
      (entries) => {
        entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
          .forEach((e, i) => {
            const item = e.target as HTMLElement;
            item.style.setProperty("--rv-delay", `${Math.min(i, 5) * step}ms`);
            item.dataset.rv = "in";
            watcher.unobserve(item);
          });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.06 },
    );
    pending.forEach((item) => watcher.observe(item));
    return () => watcher.disconnect();
  }, [sequence, revealedStep, scale]);

  const jumpTo = (key: "schedule" | "details" | "rsvp", anchor: string) => (ev: React.MouseEvent<HTMLAnchorElement>) => {
    if (!progressive) return;
    const idx = chapterIndex(key);
    if (idx > revealedStep) {
      ev.preventDefault();
      revealTo(idx, anchor);
    }
  };

  // Ceremony details as tiles. A detail that every ceremony this guest can see has in common
  // (the same hall, "children welcome", one contact) is shown once above the cards instead of
  // on each card, so each card carries only what is particular to it.
  const words = TILE_WORDS[c.event.language] ?? TILE_WORDS.en;
  const whereTile = (e: ScheduleItem) =>
    (e.place || c.venue.name) && (
      <Tile illustrated={illustrated} icon={MapPin} label={L.where}>
        {e.place || c.venue.name}
      </Tile>
    );
  const kidsTile = (e: ScheduleItem) =>
    e.kids && (
      <Tile illustrated={illustrated} icon={Baby} label={words.kids}>
        {e.kids === "welcome" ? words.welcome : words.adults}
      </Tile>
    );
  const contactTile = (e: ScheduleItem) =>
    e.contactPhone && (
      <Tile illustrated={illustrated} icon={Phone} label={words.contact}>
        <a href={`tel:${e.contactPhone.replace(/[^\d+]/g, "")}`} className={`tnum underline-offset-4 hover:underline ${illustrated ? mandapam.eventContact : ""}`}>
          {e.contactName && (illustrated ? <span>{e.contactName}</span> : `${e.contactName} · `)}
          <span dir="ltr"><PhoneNumber number={e.contactPhone} /></span>
        </a>
      </Tile>
    );
  const sameForAll = (pick: (e: ScheduleItem) => string) => {
    if (schedule.length < 2) return false;
    const first = pick(schedule[0]);
    return Boolean(first) && schedule.every((e) => pick(e) === first);
  };
  const shared = {
    where: sameForAll((e) => e.place || c.venue.name),
    kids: sameForAll((e) => e.kids ?? ""),
    contact: sameForAll((e) => (e.contactPhone ? `${e.contactName ?? ""}|${e.contactPhone}` : "")),
  };

  // The three things guests do with an invitation on the day: find the place, keep the date, ring the family.
  const directionsHref = c.venue.mapsUrl || (c.venue.name || c.venue.line1 ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery(c.venue.name, c.venue.line1, c.venue.line2))}` : "");
  const firstEvent = schedule[0];
  const mainCalendar = firstEvent?.start ? calendarUrl(`${firstEvent.title}: ${title}`, firstEvent.start, firstEvent.end, firstEvent.place || c.venue.name, firstEvent.note) : "";
  const callNumber = c.extras.contacts.find((k) => k.phone.trim())?.phone || schedule.find((e) => e.contactPhone?.trim())?.contactPhone || "";
  const callHref = callNumber ? `tel:${callNumber.replace(/[^\d+]/g, "")}` : "";

  const quickLinks = (
    <>
      <span>
        {hasSchedule && <a href="#schedule" onClick={jumpTo("schedule", "schedule")} aria-current={currentSection === "schedule" ? "location" : undefined}>{L.scheduleOne}</a>}
        {hasVenue && <a href="#venue" onClick={jumpTo("details", "venue")} aria-current={currentSection === "venue" ? "location" : undefined}>{L.venue}</a>}
      </span>
      {FEATURES.replies && <a href="#rsvp" onClick={jumpTo("rsvp", "rsvp")} aria-current={currentSection === "rsvp" ? "location" : undefined}>{c.rsvp.enabled ? L.rsvp : L.blessingsShort}</a>}
    </>
  );

  const nextChapter = progressive && revealedStep < chapters.length - 1 ? chapters[revealedStep + 1] : null;
  // The scene skin: the first screen sits on the painting itself.
  const sceneSkin = illustrated && (!classic || !!painted);
  const sceneLayout = sceneSkin && !painted && !c.theme.openingArtUrl ? SCENE_LAYOUTS[c.theme.openingArt] : undefined;
  const sceneVars = sceneLayout ? {
    "--clear-top": sceneLayout.clear[0], "--clear-bottom": sceneLayout.clear[1],
    "--scene-ink": sceneLayout.ink, "--scene-dim": sceneLayout.dim, "--scene-accent": sceneLayout.accent, "--scene-accent-deep": sceneLayout.accentDeep,
  } : {};
  const guestActions = (directionsHref || mainCalendar || callHref) && (
    <nav className="guest-actions seq" style={seqAt(4)} aria-label={L.directions}>
      {directionsHref && <a href={directionsHref} target="_blank" rel="noopener noreferrer"><MapPin size={16} strokeWidth={1.6} aria-hidden="true" />{L.directions}</a>}
      {mainCalendar && <a href={mainCalendar} target="_blank" rel="noopener"><CalendarHeart size={16} strokeWidth={1.6} aria-hidden="true" />{L.addToCalendar}</a>}
      {callHref && <a href={callHref}><Phone size={16} strokeWidth={1.6} aria-hidden="true" />{L.call}</a>}
    </nav>
  );
  const heroExtras = (
    <>
      {/* On a painting's clear band the first screen is the card alone; the buttons lead the next card. */}
      {sceneLayout && guestActions}
      {illustrated && !classic && visibleCredits.length > 0 && (
        <dl className={`seq ${mandapam.family}`} style={seqAt(5)}>
          {visibleCredits.map((credit, index) => (
            <div key={index}><dt>{credit.label}</dt><dd>{pairLine(credit.value)}</dd></div>
          ))}
        </dl>
      )}
      {illustrated && !classic && (
        <nav className={`seq ${mandapam.jumpLinks}`} style={seqAt(6)} aria-label="Invitation details">{quickLinks}</nav>
      )}
      {c.event.dateTime && !classic && (
        <div className="seq flex flex-col items-center gap-8 pt-4" style={seqAt(6)}>
          <Divider kind={c.theme.ornament} />
          <Countdown to={c.event.dateTime} labels={{ days: L.days, hours: L.hours, minutes: L.minutes, seconds: L.seconds, today: L.today }} />
        </div>
      )}
    </>
  );

  return (
    <div ref={root} data-font-pair={c.theme.fonts} data-scale={scale} data-skin={classic ? "classic" : undefined} data-scene={sceneSkin ? "" : undefined} data-scene-layout={sceneLayout ? "" : undefined} data-painted={painted ? "" : undefined} data-sequence={sequence === "off" ? undefined : sequence} className={`inv relative ${illustrated ? mandapam.invitation : ""} ${illustrated ? mandapam.previewNavigation : ""}`} style={{ ...vars, ...sceneVars, ...(bgCss && !classic ? { background: `${bgCss}, ${c.theme.colors.bg}` } : {}) } as React.CSSProperties} dir={lang.dir} lang={c.event.language === "other" ? undefined : c.event.language}>
      {fontHref && <link rel="stylesheet" href={fontHref} />}
      {wild && (
        <>
          <WildflowerSide side="left" />
          <WildflowerSide side="right" />
          <div className="pointer-events-none absolute left-0 right-0 top-3 z-[6] flex justify-center sm:top-5" aria-hidden="true" style={{ color: "var(--inv-accent)" }}>
            <FrameFlourish />
          </div>
          <div className="pointer-events-none absolute bottom-3 left-0 right-0 z-[6] flex justify-center sm:bottom-5" aria-hidden="true" style={{ color: "var(--inv-accent)" }}>
            <FrameFlourish flip />
          </div>
        </>
      )}
      {scene && <Scene kind={scene} />}
      {/* The scene the guest opened stays behind the page, framed as it was on the opening. */}
      {painted ? (
        <PaintedScene def={painted} phase={sequence === "armed" ? "rest" : sequence === "off" ? "still" : "play"} />
      ) : illustrated && !classic && <div className="scene-backdrop" aria-hidden="true" />}
      {photoBackdrop && <PhotoBackdrop file={photoBackdrop.file} tint={photoBackdrop.tint} position={photoBackdrop.position} />}
      {wash && <Watercolor kind={wash} />}
      {garden && (
        <>
          <div className="pointer-events-none absolute left-0 top-0 z-20 w-[22vw] max-w-[190px]" aria-hidden="true" style={{ color: "var(--inv-accent)" }} dangerouslySetInnerHTML={VINES} />
          <div className="pointer-events-none absolute right-0 top-0 z-20 w-[22vw] max-w-[190px]" aria-hidden="true" style={{ color: "var(--inv-accent)" }} dangerouslySetInnerHTML={VINES_MIRRORED} />
        </>
      )}
      {c.theme.fireflies && <Fireflies color={c.theme.colors.accent} inside={c.theme.frame} />}
      {c.theme.frame && !painted && (
        <div data-invitation-frame className="pointer-events-none absolute inset-3 z-[5] sm:inset-5" aria-hidden="true" style={{ border: "1px solid color-mix(in srgb, var(--inv-accent) 45%, transparent)" }} />
      )}
      {c.theme.frame && c.theme.ornament !== "none" && !painted && (
        // The flourishes belong to the corners of the whole page, so they sit at the very top and bottom and never cross the text.
        <div className="pointer-events-none absolute inset-3 z-30 sm:inset-5" aria-hidden="true" style={{ color: "var(--inv-accent)" }}>
          <span className="absolute -left-px -top-px"><Corner size={56} /></span>
          <span className="absolute -right-px -top-px" style={{ transform: "scaleX(-1)" }}><Corner size={56} /></span>
          <span className="absolute -bottom-px -left-px" style={{ transform: "scaleY(-1)" }}><Corner size={56} /></span>
          <span className="absolute -bottom-px -right-px" style={{ transform: "scale(-1,-1)" }}><Corner size={56} /></span>
        </div>
      )}
      {!preview && !unlocked && c.extras.unlockAt && (
        <SurpriseLock unlockAt={c.extras.unlockAt} title={title} invitedLabel={guest?.name ? fill(L.forGuest, { name: guest.name }) : L.invited} onUnlock={unlock} />
      )}
      {!website && c.theme.opening !== "none" && (
      <Gate
        key={preview ? "preview" : "live"}
        style={c.theme.opening}
        artwork={c.theme.openingArt}
        useArtworkReveal={!c.theme.openingArtUrl}
        english={c.event.language === "en"}
        scale={scale}
        onRevealed={() => {
          if (focusedReveal) setRevealOpened(true);
          setSequence((s) => (s === "armed" ? "play" : s));
        }}
        seal={sealText(c) || "✦"}
        title={title}
        dateLine={dateLine}
        hint={hasMusic ? L.openHint : L.soundHint}
        invitedLabel={guest?.name ? fill(L.forGuest, { name: guest.name }) : L.invited}
        onOpen={start}
        // The first page begins as the opening dissolves, so the two overlap rather than leave
        // a blank pause between them.
        onDissolve={() => setSequence((s) => (s === "armed" ? "play" : s))}
        crest={c.texts.crest.trim() || undefined}
        painted={!!painted}
      />
      )}
      {website && (
        <SiteNav
          title={displayTitle(c) || "Our wedding"}
          items={[
            ...((c.story || c.extras.chapters.length) ? [{ id: "story", label: c.storyLabel || "Story" }] : []),
            ...(c.extras.hotels.length ? [{ id: "stay", label: L.stay }] : []),
            ...(schedule.length ? [{ id: "schedule", label: "Schedule" }] : []),
            ...(c.extras.travel.trim() ? [{ id: "travel", label: L.travel }] : []),
            ...(c.extras.faq.length ? [{ id: "faq", label: L.faq }] : []),
            ...(c.extras.party.length ? [{ id: "party", label: L.party }] : []),
            ...(c.photos.length ? [{ id: "photos", label: "Moments" }] : []),
            ...(FEATURES.replies ? [{ id: "rsvp", label: "Blessings" }] : []),
          ]}
        />
      )}
      {hasMusic && (!focusedReveal || revealOpened) && <MusicToggle playing={playing} onToggle={toggle} on={L.musicOn} off={L.musicOff} />}

      <main inert={focusedReveal && !revealOpened} className={`relative z-10 ${wild ? "px-[15vw] pt-10 sm:px-[min(14vw,130px)]" : c.theme.frame ? "px-3 sm:px-6" : ""}`}>
        {c.extras.announcement.trim() && (
          <div role="status" className="relative z-20 px-5 py-3 text-center text-sm" style={{ background: "var(--inv-accent)", color: "var(--inv-bg-deep)" }}>
            {c.extras.announcement}
          </div>
        )}
        {/* Hero */}
        {website ? (
          <section id="top" className="relative -mx-3 flex min-h-[94vh] items-end overflow-hidden sm:-mx-6">
            {heroImage ? (
              <div aria-hidden="true" className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${heroImage})` }} />
            ) : (
              <div aria-hidden="true" className="absolute inset-0" style={{ background: `linear-gradient(160deg, ${c.theme.colors.bgDeep}, ${c.theme.colors.accentDeep})` }} />
            )}
            <div aria-hidden="true" className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(0,0,0,.18) 0%, rgba(0,0,0,.05) 35%, rgba(0,0,0,.72) 100%)" }} />
            <div className="relative z-10 mx-auto w-full max-w-6xl px-5 pb-16 sm:px-10 sm:pb-24" style={{ color: "#fff" }}>
              {c.texts.eyebrow && <p className="eyebrow" style={{ color: "#fff", opacity: 0.85 }}>{c.texts.eyebrow}</p>}
              <h1 className="display mt-3 text-[clamp(3rem,11vw,7.5rem)] font-normal leading-[0.95]" style={{ textWrap: "balance" }}>
                {c.hosts.name2.trim() ? `${c.hosts.name1} & ${c.hosts.name2}` : c.hosts.name1 || "Your names"}
              </h1>
              {c.event.headline && <p className="mt-5 max-w-lg text-lg" style={{ opacity: 0.92 }}>{c.event.headline}</p>}
              <div className="mt-7 grid gap-1 text-lg">
                {dateLong && <p className="display text-[clamp(1.3rem,3vw,1.9rem)]">{dateLong}</p>}
                {(c.venue.name || c.event.city) && <p style={{ opacity: 0.9 }}><Joined parts={[c.venue.name, c.event.city]} /></p>}
              </div>
              {FEATURES.replies && (
                <a href="#rsvp" className="btn mt-9" style={{ background: "#fff", color: "#1b1a17", borderColor: "#fff" }}>
                  {L.rsvp}
                </a>
              )}
            </div>
          </section>
        ) : (
        <Section id="top" className={`flex flex-col items-center gap-8 pb-24 pt-20 text-center sm:pt-28 ${illustrated ? mandapam.hero : ""}`}>
          <SceneFit on={!!sceneLayout}>
          {c.heroPhoto && !classic && (
            <div className="hairline seq h-40 w-40 overflow-hidden rounded-full border-4 sm:h-52 sm:w-52" style={seqAt(0)}>
              <img src={c.heroPhoto} alt="" className="h-full w-full object-cover" />
            </div>
          )}
          {c.theme.ornament !== "none" && !wild && !garden && !painted && (
            <div className="seq accent" data-fit="" style={seqAt(0)} aria-hidden="true">
              <Motif kind={c.theme.ornament} />
            </div>
          )}
          {c.texts.verse.trim() && (
            <figure className="seq m-0 max-w-xl" style={seqAt(1)}>
              <blockquote className="display m-0 text-[clamp(1.1rem,2.2vw,1.4rem)] italic leading-relaxed">{c.texts.verse}</blockquote>
              {c.texts.verseSource.trim() && <figcaption className="eyebrow mt-3">{c.texts.verseSource}</figcaption>}
            </figure>
          )}
          {c.texts.crest.trim() && (
            <p data-edit="crest" className="display accent seq text-[clamp(1.4rem,3vw,2rem)] leading-none" style={seqAt(1)} aria-hidden="true">
              {c.texts.crest}
            </p>
          )}
          {c.theme.titleStyle === "stacked" ? (
            <div className="seq flex flex-col items-center gap-1" style={{ ...seqAt(1), fontFamily: '"Cormorant Garamond", Georgia, serif' }}>
              <p className="uppercase tracking-[0.14em] text-[clamp(1.05rem,2.6vw,1.5rem)]">{c.texts.titleLead || L.invited}</p>
              <p className="uppercase tracking-[0.04em] text-[clamp(2.6rem,10vw,5.6rem)] leading-none">{c.texts.title || EVENT_TYPES[c.event.type].label}</p>
              {c.hosts.name2.trim() || c.texts.titleJoin ? <p className="text-[clamp(1.1rem,3vw,1.6rem)]">{c.texts.titleJoin || "of"}</p> : null}
            </div>
          ) : (
            c.texts.eyebrow && <p data-edit="eyebrow" className="eyebrow seq" style={seqAt(1)}>{c.texts.eyebrow}</p>
          )}
          {classic && c.theme.ornament === "garden" && c.theme.openingArt === "temple" && !c.theme.openingArtUrl && (
            <img src="/landing/classic-jasmine.webp" alt="" className="classic-jasmine seq" style={seqAt(1)} />
          )}
          <h1 ref={heading} data-edit="names" data-fit="" tabIndex={focusedReveal ? -1 : undefined} className={`seq seq-names display relative text-[clamp(2.6rem,10vw,7rem)] font-normal italic leading-[0.95] ${c.theme.foil ? "foil" : ""}`} style={{ ...seqAt(2), textWrap: "balance" }}>
            {c.hosts.name2.trim() ? (
              <>
                <span className="seq-name" data-side="start">{c.hosts.name1}</span>
                {c.theme.bigAmpersand ? (
                  <>
                    <span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 -z-10 -translate-x-1/2 -translate-y-1/2 select-none not-italic" style={{ fontSize: "3.2em", lineHeight: 1, color: "var(--inv-ink-dim)", opacity: 0.3 }}>
                      &amp;
                    </span>
                    <span className="mx-[0.2em]" />
                  </>
                ) : (
                  <span className="seq-amp display accent mx-[0.15em] inline-block not-italic" style={{ fontSize: "0.6em", verticalAlign: "0.12em" }}>
                    &amp;
                  </span>
                )}
                <span className="seq-name" data-side="end">{c.hosts.name2}</span>
              </>
            ) : (
              <span className="seq-name" data-side="start">{c.hosts.name1 || "Your name"}</span>
            )}
          </h1>
          {c.hosts.nameTranslit.trim() && (
            <p dir="ltr" className="seq dim text-[0.72rem] uppercase tracking-[0.28em]" style={{ ...seqAt(3), marginTop: "-0.3rem" }}>
              {c.hosts.nameTranslit}
            </p>
          )}
          {c.hosts.subline && <p data-edit="subline" className="seq display text-[clamp(1.3rem,3vw,1.9rem)]" style={seqAt(3)}>{c.hosts.subline}</p>}
          {c.event.headline && c.theme.titleStyle !== "stacked" && <p data-edit="headline" className="seq dim max-w-md text-lg" style={seqAt(3)}>{c.event.headline}</p>}
          <div className="seq flex flex-col items-center gap-2" style={seqAt(4)}>
            {illustrated && c.theme.dateStyle === "formal" && c.event.dateTime ? (
              <div className={mandapam.dateLine}>
                <p>{dateLong}</p><p>{timeLabel(c.event.dateTime, tz, loc)} · {tzShort(tz, loc)}</p>
              </div>
            ) : c.theme.dateStyle === "formal" && c.event.dateTime ? (
              <div dir="ltr" className="grid max-w-md gap-1">
                <p className="display text-[clamp(1.15rem,2.6vw,1.4rem)] leading-snug">{formalDate(c.event.dateTime, tz)}</p>
                <p className="dim text-[clamp(0.95rem,2.2vw,1.1rem)] leading-snug">{formalTime(c.event.dateTime, tz)}</p>
              </div>
            ) : c.theme.dateStyle === "numeric" && c.event.dateTime ? (
              <p dir="ltr" data-fit="" className="display text-[clamp(1.6rem,4.4vw,2.6rem)] tracking-[0.08em]">{numericDate(c.event.dateTime, tz)}</p>
            ) : c.theme.dateStyle === "split" && dateParts ? (
              <div className="flex items-center gap-5" dir="ltr" data-fit="">
                <span className="display text-[clamp(3.2rem,9vw,5rem)] leading-none">{dateParts.day}</span>
                <span className="accent h-[clamp(3rem,8vw,4.4rem)] w-px" style={{ background: "currentColor" }} aria-hidden="true" />
                <span className="flex flex-col items-start text-start">
                  <span className="text-[clamp(1.1rem,3vw,1.5rem)] uppercase tracking-[0.18em]">{dateParts.weekday}</span>
                  <span className="dim text-[clamp(0.95rem,2.4vw,1.2rem)] uppercase tracking-[0.18em]">{dateParts.month}</span>
                </span>
              </div>
            ) : (
              dateLong && <p className="display text-[clamp(1.2rem,3vw,1.6rem)]">{dateLong}</p>
            )}
            {c.texts.dateTranslit.trim() && (
              <p dir="ltr" className="dim text-[0.7rem] uppercase tracking-[0.22em]">
                {c.texts.dateTranslit}
              </p>
            )}
            {!classic && (c.venue.name || c.event.city) && (
              <p className="venue-line accent text-sm uppercase tracking-[0.22em]"><Joined parts={[c.venue.name, c.event.city]} /></p>
            )}
            {!classic && c.extras.hashtag.trim() && <p className="dim text-sm">{c.extras.hashtag.startsWith("#") ? c.extras.hashtag : `#${c.extras.hashtag}`}</p>}
          </div>
          {!sceneLayout && guestActions}
          {classic && c.heroPhoto && (
            <figure className="classic-photo seq" style={seqAt(5)}>
              <img src={c.heroPhoto} alt="" />
            </figure>
          )}
          {!sceneSkin && heroExtras}
        {garden && !illustrated && (
            <div className="mt-2 flex w-full justify-center" style={{ color: "var(--inv-accent)" }}>
              <Mandap />
            </div>
          )}
          </SceneFit>
        </Section>
        )}
        {/* On a painting the first screen holds only the invitation itself; the family, the
            section links and the countdown follow on a card, never over the drawing. */}
        {sceneSkin && !classic && (
          <Section id="when" className="flex flex-col items-center gap-7 text-center">{heroExtras}</Section>
        )}

        {classic && (
          <a href="#couple" className="classic-scroll" aria-label={L.couple}>
            <ChevronDown size={22} strokeWidth={1.4} aria-hidden="true" />
          </a>
        )}
        {/* Classic: the couple, then (placed after the ceremonies) the countdown. */}
        {classic && (
          <Section id="couple" className="classic-couple">

            <h2 className="label classic-couple-heading">{L.couple}</h2>
            <div className="classic-pair">
              <p className="classic-name">{c.hosts.name1}</p>
              {c.hosts.name2.trim() && (
                <>
                  <span className="classic-and" aria-hidden="true">&amp;</span>
                  <p className="classic-name">{c.hosts.name2}</p>
                </>
              )}
            </div>
            {visibleCredits.length > 0 && (
              <dl className="classic-parents">
                {visibleCredits.map((k, i) => (
                  <div key={k.label + i}><dt>{k.label}</dt><dd>{pairLine(k.value)}</dd></div>
                ))}
              </dl>
            )}
          </Section>
        )}
        {classic && c.event.dateTime && (
          <Section id="countdown" className="classic-countdown">

            <p className="label">{L.saveDate}</p>
            <h2>{dateLong}</h2>
            <Countdown to={c.event.dateTime} labels={{ days: L.days, hours: L.hours, minutes: L.minutes, seconds: L.seconds, today: L.today }} />
          </Section>
        )}

        {/* Story */}
        {hasStory && !classic && isVisible("story") && (
          <Section id="story" className="chapter-enter pb-24">
            <div className="grid gap-8 md:grid-cols-12">
              <div className="md:col-span-4">
                <p className="label">{c.storyLabel}</p>
              </div>
              <div className="md:col-span-8">
                {c.story && (
                  <p className="display text-[clamp(1.35rem,2.6vw,1.8rem)] leading-[1.45]" style={{ maxWidth: "34ch" }}>
                    {c.story}
                  </p>
                )}
                {c.extras.chapters.length > 0 && (
                  <ol className="hairline relative mt-12 grid gap-12 border-s ps-8">
                    {c.extras.chapters.map((ch, i) => (
                      <li key={i} className="relative">
                        <span className="absolute -start-[2.55rem] top-1.5 h-3 w-3 rotate-45" style={{ background: "var(--inv-accent)" }} aria-hidden="true" />
                        {ch.date && <p className="label">{ch.date}</p>}
                        <h3 className="display mt-2 text-[clamp(1.5rem,3vw,2rem)] leading-tight">{ch.title}</h3>
                        {ch.text && <p className="dim mt-3 max-w-[52ch] text-lg leading-relaxed">{ch.text}</p>}
                        {ch.photo && <img src={ch.photo} alt={ch.title} loading="lazy" className="mt-5 block w-full max-w-md" />}
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </div>
          </Section>
        )}

        {/* Schedule */}
        {hasSchedule && isVisible("schedule") && (
          <Section id="schedule" className="chapter-enter pb-24">

            <div className={`hairline mb-10 flex flex-wrap items-end justify-between gap-4 border-b pb-4 ${illustrated ? mandapam.scheduleHeading : ""}`}>
              <h2 className="display text-[clamp(2rem,5vw,3rem)] italic leading-none">{schedule.length > 1 ? L.scheduleMany : L.scheduleOne}</h2>
              <p className="dim text-sm">{fill(L.timesNote, { tz: tzShort(tz, loc) })}</p>
            </div>
            {(shared.where || shared.kids || shared.contact) && (
              <div className={illustrated ? mandapam.sharedDetails : "hairline mb-12 grid gap-x-8 gap-y-5 border-b pb-8 sm:grid-cols-3"}>
                {shared.where && whereTile(schedule[0])}
                {shared.kids && kidsTile(schedule[0])}
                {shared.contact && contactTile(schedule[0])}
              </div>
            )}
            <ol className={illustrated ? mandapam.schedule : `grid gap-x-10 gap-y-12 ${schedule.length > 2 ? "md:grid-cols-3" : schedule.length === 2 ? "md:grid-cols-2" : "mx-auto w-full max-w-md"}`}>
              {schedule.map((e) => (
                <li key={e.key} data-ceremony={painted ? ceremonyOf(e.key, e.title) ?? undefined : undefined} className={illustrated ? mandapam.event : "hairline flex flex-col gap-5 border p-6 sm:p-7"}>
                  <div className={illustrated ? mandapam.eventHeading : "flex flex-col items-center gap-2 text-center"}>
                    {(() => {
                      // Illustrated invitations always show a painted ceremony drawing; a lamp when nothing else fits.
                      const art = !e.icon && (eventArt(e.key, e.title) ?? (illustrated && c.event.type !== "corporate" ? "diya" : null));
                      if (art) return <span className="event-art" style={{ "--event-art": `url("/ceremony/${art}.webp")` } as React.CSSProperties} aria-hidden="true" />;
                      const Guess = eventIcon(e.key, e.title);
                      return (
                        <span className="hairline mb-1 flex h-12 w-12 items-center justify-center rounded-full border" style={{ color: "var(--inv-accent)" }} aria-hidden="true">
                          {e.icon ? <Icon name={e.icon} size={22} strokeWidth={1.4} /> : <Guess size={22} strokeWidth={1.4} />}
                        </span>
                      );
                    })()}
                    <h3 className="display text-[clamp(1.6rem,3vw,2.1rem)] leading-tight">{e.title}</h3>
                    {e.titleSub && (
                      <p dir="ltr" className="dim text-[0.68rem] uppercase tracking-[0.2em]">
                        {e.titleSub}
                      </p>
                    )}
                    <p className="label">{dayLabel(e.start, tz, loc) || " "}</p>
                    {e.start && (
                      <p className="tnum text-sm">
                        {timeLabel(e.start, tz, loc)}
                        {e.end ? ` ${L.to} ${timeLabel(e.end, tz, loc)}` : ` ${L.onwards}`}
                      </p>
                    )}
                  </div>
                  {!illustrated && <span className="hairline mx-auto block h-px w-16 border-t" aria-hidden="true" />}
                  <div className={illustrated ? mandapam.eventDetails : "grid gap-x-6 gap-y-5 sm:grid-cols-2"}>
                    {!shared.where && whereTile(e)}
                    {(e.dress || e.dressColors?.length) && (
                      <Tile illustrated={illustrated} icon={Shirt} label={L.wear}>
                        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          {e.dress}
                          {e.dressColors?.length ? (
                            <span className="flex gap-1.5" aria-hidden="true">
                              {e.dressColors.map((hex) => (
                                <span key={hex} className="h-4 w-4 rounded-full border" style={{ background: hex, borderColor: "color-mix(in srgb, var(--inv-ink) 25%, transparent)" }} />
                              ))}
                            </span>
                          ) : null}
                        </span>
                      </Tile>
                    )}
                    {!shared.kids && kidsTile(e)}
                    {e.dry && <Tile illustrated={illustrated} icon={WineOff} label="·">{(TILE_WORDS[c.event.language] ?? TILE_WORDS.en).dry}</Tile>}
                    {e.officiant && (
                      <Tile illustrated={illustrated} icon={UserRound} label={(TILE_WORDS[c.event.language] ?? TILE_WORDS.en).officiant}>
                        {e.officiant}
                      </Tile>
                    )}
                    {!shared.contact && contactTile(e)}
                  </div>
                  {e.photos && e.photos.length > 0 && (
                    <div className={`grid gap-2 ${illustrated ? mandapam.eventMedia : ""} ${e.photos.length === 1 ? "" : e.photos.length === 2 ? "grid-cols-2" : "grid-cols-3"}`}>
                      {e.photos.map((u) => (
                        <img key={u} src={u} alt={e.title} loading="lazy" className="block aspect-[4/5] w-full object-cover" />
                      ))}
                    </div>
                  )}
                  {e.note && <p className={illustrated ? mandapam.eventNote : "dim text-center text-base leading-relaxed"}>{e.note}</p>}
                  {e.extra && <p className={illustrated ? mandapam.eventNote : "dim text-center text-sm leading-relaxed"}>{e.extra}</p>}
                  {e.transport && Object.values(e.transport).some(Boolean) && (
                    <ul className={`grid gap-2 text-sm ${illustrated ? mandapam.eventMedia : ""}`}>
                      {(
                        [
                          ["bus", Bus],
                          ["train", TrainFront],
                          ["car", Car],
                          ["auto", Bike],
                        ] as const
                      ).map(([k, Icon]) =>
                        e.transport?.[k] ? (
                          <li key={k} className="flex items-start gap-3">
                            <Icon size={16} strokeWidth={1.6} className="accent mt-0.5 shrink-0" aria-label={k} />
                            <span>{e.transport[k]}</span>
                          </li>
                        ) : null,
                      )}
                    </ul>
                  )}
                  {e.mapsUrl && (
                    <a href={e.mapsUrl} target="_blank" rel="noopener noreferrer" className={illustrated ? mandapam.eventMapLink : "accent mx-auto w-fit text-[0.85rem] font-medium underline-offset-[6px] hover:underline"}>
                      {L.openMaps} <span aria-hidden="true">↗</span>
                    </a>
                  )}
                  {e.start && (
                    <div className={illustrated ? mandapam.calendarLinks : "mt-auto flex flex-wrap items-center justify-center gap-x-5 gap-y-2"}>
                      <a
                        href={calendarUrl(`${e.title}: ${title}`, e.start, e.end, e.place || c.venue.name, e.note)}
                        target="_blank"
                        rel="noopener"
                        className="accent inline-flex w-fit items-center gap-2 text-[0.85rem] font-medium underline-offset-[6px] hover:underline"
                      >
                        {L.addToCalendar} <span aria-hidden="true">↗</span>
                      </a>
                      <a
                        href={icsHref(`${e.title}: ${title}`, e.start, e.end, e.place || c.venue.name, e.note)}
                        download={`${slug || "invitation"}-${e.key}.ics`}
                        className="dim inline-flex w-fit items-center gap-2 text-[0.85rem] underline-offset-[6px] hover:underline"
                      >
                        Apple / Outlook
                      </a>
                    </div>
                  )}
                </li>
              ))}
            </ol>
          </Section>
        )}

        {/* A sealed note from the hosts that opens on the day itself. */}
        {c.texts.dayNote.trim() && c.event.dateTime && (hasSchedule ? isVisible("schedule") : true) && (
          <Section id="note" className="pb-24">
            <DayNote
              note={c.texts.dayNote}
              signature={c.texts.signature}
              dateTime={c.event.dateTime}
              tz={tz}
              dateLabel={dateLine}
              art="/landing/day-note-envelope.webp"
              preview={Boolean(preview)}
              labels={L}
            />
          </Section>
        )}

        {/* Venue & Event Details */}
        {hasDetails && isVisible("details") && (
        <div className="chapter-enter">
        {/* Venue */}
        {hasVenue && (
          <Section id="venue" className="pb-24">
            <div className={illustrated ? mandapam.venueCard : "hairline grid gap-10 border-y py-12 md:grid-cols-12"}>
              <div className={illustrated ? mandapam.venueInfo : "flex flex-col gap-5 md:col-span-5"}>

                {c.venue.name && <p className="label">{L.venue}</p>}
                <h2 className="display text-[clamp(2rem,5vw,3rem)] italic leading-none">{c.venue.name || L.venue}</h2>
                <address className="dim not-italic leading-relaxed">
                  {addressLines(c.venue.line1, c.venue.line2).map((line) => (
                    <span key={line} className="block">{line}</span>
                  ))}
                </address>
                {c.venue.mapsUrl && (
                  <a href={c.venue.mapsUrl} target="_blank" rel="noopener" className="btn btn-ghost w-fit">
                    {L.openMaps} <span aria-hidden="true">↗</span>
                  </a>
                )}
              </div>
              {c.venue.embedMap && (c.venue.line1 || c.venue.name) && (
                <div className={illustrated ? mandapam.venueMap : "hairline overflow-hidden border md:col-span-12"}>
                  <MapEmbed
                    title={c.venue.name || L.venue}
                    query={mapQuery(c.venue.name, c.venue.line1, c.venue.line2)}
                    label={L.showMap}
                    className={illustrated ? mandapam.mapFrame : "block h-[320px] w-full border-0 md:h-[380px]"}
                  />
                </div>
              )}
              {(c.venue.directions || c.venue.stay) && <div className={illustrated ? mandapam.venueNotes : "grid gap-8 md:col-span-7 md:ps-10"}>
                {c.venue.directions && (
                  <div>
                    <p className="label mb-3">{L.gettingThere}</p>
                    <p className="leading-relaxed">{c.venue.directions}</p>
                  </div>
                )}
                {c.venue.stay && (
                  <div>
                    <p className="label mb-3">{L.stayingOver}</p>
                    <p className="leading-relaxed">{c.venue.stay}</p>
                  </div>
                )}
              </div>}
            </div>
          </Section>
        )}

        {/* Where to stay */}
        {c.extras.hotels.length > 0 && (
          <Section id="stay" className="pb-24">

            <p className="label mb-3">{L.stay}</p>
            <h2 className="display mb-8 text-[clamp(1.8rem,4vw,2.6rem)] italic leading-none">{L.stayHeading}</h2>
            <ul className="grid gap-4 sm:grid-cols-2">
              {c.extras.hotels.map((h, i) => (
                <li key={i} className="hairline border p-5">
                  <p className="display text-xl">{h.name}</p>
                  {h.note && <p className="dim mt-2 text-sm leading-relaxed">{h.note}</p>}
                  {/^https?:\/\//i.test(h.url) && (
                    <a href={h.url} target="_blank" rel="noopener noreferrer" className="accent mt-3 inline-block text-[0.85rem] font-medium underline-offset-[6px] hover:underline">
                      {L.viewHotel} <span aria-hidden="true">↗</span>
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </Section>
        )}

        {/* Travel */}
        {c.extras.travel.trim() && (
          <Section id="travel" className="pb-24">

            <p className="label mb-3">{L.travel}</p>
            <h2 className="display mb-6 text-[clamp(1.8rem,4vw,2.6rem)] italic leading-none">{L.travelHeading}</h2>
            <p className="max-w-2xl whitespace-pre-line leading-relaxed">{c.extras.travel}</p>
          </Section>
        )}

        {/* Q & A */}
        {c.extras.faq.length > 0 && (
          <Section id="faq" className="pb-24">

            <p className="label mb-3">{L.faq}</p>
            <h2 className="display mb-8 text-[clamp(1.8rem,4vw,2.6rem)] italic leading-none">{L.faqHeading}</h2>
            <div className="hairline border-t">
              {c.extras.faq.map((f, i) => (
                <details key={i} className="hairline group border-b">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <span className="accent transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                  </summary>
                  <p className="dim max-w-2xl pb-6 leading-relaxed">{f.a}</p>
                </details>
              ))}
            </div>
          </Section>
        )}

        {/* Wedding party */}
        {c.extras.party.length > 0 && !classic && (
          <Section id="party" className="pb-24">
            <p className="label mb-3">{L.party}</p>
            <h2 className="display mb-10 text-[clamp(1.8rem,4vw,2.6rem)] italic leading-none">{L.partyHeading}</h2>
            <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
              {c.extras.party.map((p, i) => (
                <li key={i} className="text-center">
                  <span className="hairline mx-auto flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border">
                    {p.photo ? <img src={p.photo} alt={p.name} loading="lazy" className="h-full w-full object-cover" /> : <span className="display accent text-3xl">{p.name.trim()[0] ?? ""}</span>}
                  </span>
                  <p className="display mt-4 text-lg">{p.name}</p>
                  {p.role && <p className="label mt-1">{p.role}</p>}
                  {p.note && <p className="dim mt-2 text-sm leading-relaxed">{p.note}</p>}
                </li>
              ))}
            </ul>
          </Section>
        )}

        {/* Live stream */}
        {/^https?:\/\//i.test(c.extras.livestream.url.trim()) && (
          <Section id="live" className="pb-24">

            <div className="hairline flex flex-col items-center gap-5 border-y py-10 text-center">
              <p className="label">{c.extras.livestream.label || "Watch live"}</p>
              <a href={c.extras.livestream.url.trim()} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                {c.extras.livestream.label || "Watch live"} <span aria-hidden="true">↗</span>
              </a>
            </div>
          </Section>
        )}

        {/* A video the hosts chose: a pre-wedding shoot, a family film (YouTube, privacy-enhanced) */}
        {c.extras.video?.youtubeId && (
          <Section id="video" className="pb-24">
            <div className="flex flex-col items-center gap-5 text-center">
              <p className="label">{c.extras.video.title || "Watch our video"}</p>
              <div className="w-full max-w-3xl overflow-hidden rounded-lg" style={{ aspectRatio: "16 / 9", background: "#000" }}>
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${c.extras.video.youtubeId}?rel=0&modestbranding=1&playsinline=1`}
                  title={c.extras.video.title || "Video"}
                  className="h-full w-full"
                  loading="lazy"
                  allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              </div>
            </div>
          </Section>
        )}

        {/* Photos */}
        {c.photos.length > 0 && classic && (
          <Section id="photos">
            <PhotoSlider photos={c.photos} label={L.moments} />
          </Section>
        )}
        {c.photos.length > 0 && !classic && (
          <Section id="photos" className="pb-24">
            <p className="label mb-8">{L.moments}</p>
            <div className="columns-2 gap-4 md:columns-3 [&>figure]:mb-4 [&>figure]:break-inside-avoid">
              {c.photos.map((p, i) => (
                <figure key={p.url + i} className="m-0">
                  <button type="button" className="block w-full cursor-zoom-in" onClick={() => setZoom(i)} aria-label={`Enlarge photo ${i + 1}`}>
                    <img src={p.url} alt={p.caption || ""} loading="lazy" className="block w-full" />
                  </button>
                  {p.caption && <figcaption className="dim mt-2 text-xs">{p.caption}</figcaption>}
                </figure>
              ))}
            </div>
          </Section>
        )}

        {zoom !== null && c.photos[zoom] && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Photo"
            className="fixed inset-0 z-[70] flex items-center justify-center p-4"
            style={{ background: "color-mix(in srgb, var(--inv-bg-deep) 94%, transparent)" }}
            onClick={() => setZoom(null)}
            onKeyDown={(ev) => {
              if (ev.key === "Escape") setZoom(null);
              if (ev.key === "ArrowRight") setZoom((z) => (z === null ? z : (z + 1) % c.photos.length));
              if (ev.key === "ArrowLeft") setZoom((z) => (z === null ? z : (z - 1 + c.photos.length) % c.photos.length));
            }}
          >
            <button type="button" className="accent absolute right-4 top-4 p-2" aria-label="Close" onClick={() => setZoom(null)} autoFocus>
              <X size={28} />
            </button>
            {c.photos.length > 1 && (
              <button
                type="button"
                className="accent absolute left-2 top-1/2 -translate-y-1/2 p-2"
                aria-label="Previous photo"
                onClick={(ev) => {
                  ev.stopPropagation();
                  setZoom((z) => (z === null ? z : (z - 1 + c.photos.length) % c.photos.length));
                }}
              >
                <ChevronLeft size={36} />
              </button>
            )}
            <figure className="m-0 max-h-full max-w-full" onClick={(ev) => ev.stopPropagation()}>
              <img src={c.photos[zoom].url} alt={c.photos[zoom].caption || ""} className="max-h-[85vh] max-w-full object-contain" />
              {c.photos[zoom].caption && <figcaption className="dim mt-3 text-center text-sm">{c.photos[zoom].caption}</figcaption>}
            </figure>
            {c.photos.length > 1 && (
              <button
                type="button"
                className="accent absolute right-2 top-1/2 -translate-y-1/2 p-2"
                aria-label="Next photo"
                onClick={(ev) => {
                  ev.stopPropagation();
                  setZoom((z) => (z === null ? z : (z + 1) % c.photos.length));
                }}
              >
                <ChevronRight size={36} />
              </button>
            )}
          </div>
        )}

        {/* Tagline */}
        {c.texts.tagline.trim() && !classic && (
          <Section id="tagline" className="pb-24 text-center">
            <p className="display text-[clamp(1.5rem,4vw,2.4rem)] italic">{c.texts.tagline}</p>
          </Section>
        )}
        </div>
        )}

        {/* Replies when the host asks for them; otherwise blessings for the family. */}
        {isVisible("rsvp") && (
        <div className="chapter-enter">
        {/* Guest replies are off for now (FEATURES.replies); the contacts and gifts below stay. */}
        {FEATURES.replies && <Section id="rsvp" className="pb-28">
          <div className={illustrated ? mandapam.rsvpCard : "grid gap-10 md:grid-cols-12"}>
            <div className={illustrated ? mandapam.rsvpIntro : "flex flex-col gap-4 md:col-span-4"}>

              {c.rsvp.enabled ? (
                <>
                  <h2 className="display text-[clamp(2rem,5vw,3rem)] italic leading-none">{c.rsvp.tickets ? L.rsvpTicketTitle : L.rsvpTitle}</h2>
                  <p className="dim leading-relaxed">{preview ? "Try a reply here. Nothing is sent to a host." : c.rsvp.tickets ? L.rsvpTicketNote : L.rsvpNote}</p>
                </>
              ) : (
                <>
                  <h2 className="display text-[clamp(2rem,5vw,3rem)] italic leading-none">{L.blessings}</h2>
                  <p className="dim leading-relaxed">{L.blessingsNote}</p>
                </>
              )}
            </div>
            <div className={illustrated ? mandapam.rsvpBody : "md:col-span-7 md:col-start-6"}>
              {c.rsvp.enabled ? (
                <RsvpForm
                  key={`${guest?.name ?? ""}|${schedule.map(event => event.key).join(",")}|${c.rsvp.mode}|${c.rsvp.tickets}|${c.rsvp.askCompany}|${c.rsvp.maxParty}|${c.event.language}`}
                  config={c}
                  slug={slug}
                  onPreviewRsvp={onPreviewRsvp}
                  guestToken={guest?.token}
                  guestName={guest?.name}
                  events={schedule}
                  illustrated={illustrated}
                  preview={preview}
                />
              ) : (
                <WishBook slug={slug} preview={Boolean(preview)} guestName={guest?.name ?? ""} labels={L} heading={false} />
              )}
            </div>
          </div>
        </Section>}

        {/* Contacts */}
        {!classic && c.extras.contacts.some((p) => p.phone.trim()) && (
          <Section id="contacts" className="pb-24">
            <div className="hairline flex flex-col items-center gap-5 border-y py-10 text-center">
              <p className="label">{L.lostCall}</p>
              <ul className="flex flex-wrap justify-center gap-x-10 gap-y-3">
                {c.extras.contacts
                  .filter((p) => p.phone.trim())
                  .map((p, i) => (
                    <li key={p.phone + i}>
                      <a href={`tel:${p.phone.replace(/[^\d+]/g, "")}`} className="tnum underline-offset-[6px] hover:underline">
                        <span className="dim">{p.name ? `${p.name} · ` : ""}</span>
                        <PhoneNumber number={p.phone} />
                      </a>
                    </li>
                  ))}
              </ul>
            </div>
          </Section>
        )}

        {/* Wish book */}
        {FEATURES.replies && c.extras.wishBook && c.rsvp.enabled && (
          <Section id="wishes" className="pb-24">
            <WishBook slug={slug} preview={!!preview} guestName={guest?.name ?? ""} labels={L} />
          </Section>
        )}

        {/* Gifts */}
        {(c.extras.gift.note.trim() || c.extras.gift.upiId.trim()) && (
          <Section id="gifts" className="pb-24">

            <div className="hairline flex flex-col items-center gap-5 border-y py-12 text-center">
              <p className="label">{c.extras.gift.title || "Blessings & gifts"}</p>
              {c.extras.gift.note.trim() && <p className="display max-w-lg text-[clamp(1.2rem,2.4vw,1.6rem)] leading-snug">{c.extras.gift.note}</p>}
              {/^[\w.-]{2,}@[\w.-]{2,}$/.test(c.extras.gift.upiId.trim()) && (
                <UpiGift upiId={c.extras.gift.upiId.trim()} payee={c.extras.gift.upiName.trim() || title} payLabel={L.payUpi} />
              )}
            </div>
          </Section>
        )}

        {/* Footer */}
        <footer className="mx-auto w-full max-w-5xl px-5 pb-28 sm:px-8">
          {classic ? <p className="classic-monogram" aria-hidden="true">{sealText(c)}</p> : <Divider kind={c.theme.ornament} />}
          {c.texts.signature.trim() && <p className="display mt-10 text-center text-lg italic">{c.texts.signature}</p>}
          {visibleCredits.length > 0 && !illustrated && (
            <div className={`mt-10 grid gap-8 text-center ${visibleCredits.length > 1 ? "sm:grid-cols-2 sm:text-start" : ""}`}>
              {visibleCredits.map((k, i) => (
                <div key={k.label + i} className={i === visibleCredits.length - 1 && visibleCredits.length > 1 ? "sm:text-end" : ""}>
                  <p className="label mb-2">{k.label}</p>
                  <p className="display text-xl">{k.value}</p>
                </div>
              ))}
            </div>
          )}
          {(c.music.credit || c.texts.footerNote) && (
            <p className="dim mt-14 text-center text-xs">{[c.music.credit, c.texts.footerNote].filter(Boolean).join(" · ")}</p>
          )}
          {!preview && (
            <p className="dim mt-4 text-center text-[0.75rem] opacity-70">
              Made with {BRAND}
            </p>
          )}
        </footer>
        </div>
        )}

        {nextChapter && (
          <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-5 pb-24 pt-2 text-center">
            <div className="flex flex-wrap items-center justify-center" aria-label={`Section ${revealedStep + 1} of ${chapters.length}`}>
              {chapters.map((ch, idx) => (
                // The dot stays small, but the button around it is big enough to tap.
                <button
                  key={ch.key}
                  type="button"
                  onClick={() => revealTo(idx, ch.anchor)}
                  aria-label={`Go to ${ch.label}`}
                  aria-current={idx === revealedStep ? "step" : undefined}
                  className="grid h-11 min-w-8 place-items-center px-1"
                >
                  <span
                    aria-hidden="true"
                    className="block h-2 rounded-full transition-all"
                    style={{
                      width: idx === revealedStep ? "22px" : "8px",
                      background: idx <= revealedStep ? "var(--inv-accent)" : "color-mix(in srgb, var(--inv-accent) 28%, transparent)",
                    }}
                  />
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => revealTo(revealedStep + 1, nextChapter.anchor)}
              className="btn group"
            >
              <span>{nextChapter.label}</span>
              <ChevronDown size={15} className="nudge-down" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => revealTo(chapters.length - 1)}
              className="dim min-h-11 px-2 text-[0.85rem] underline-offset-4 hover:underline"
            >
              Show full invitation
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

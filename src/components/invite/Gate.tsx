"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useAnimate, useReducedMotion } from "motion/react";
import { giftOpening, OpeningGift } from "./OpeningGift";
import styles from "./curtain.module.css";
import { artworkAt, ILLUSTRATED_REVEALS, MANDAPAM_ARTWORK, type MandapamArtwork } from "@/lib/mandapam-artwork";
import type { Opening } from "@/lib/types";
import { CandlesReveal, ScratchReveal } from "./Reveals";
import { LottieArt, type LottieArtHandle } from "./LottieArt";
import { burstOpening, type OpeningBurst } from "@/lib/celebrate";

type Props = {
  style: Opening;
  artwork: MandapamArtwork;
  useArtworkReveal?: boolean;
  english?: boolean;
  seal: string;
  title: string;
  dateLine: string;
  hint: string;
  invitedLabel: string;
  onOpen: () => void;
  onDissolve?: () => void;
  onRevealed?: () => void;
  crest?: string;
  scale?: "grand" | "simple";
  // The invitation has a painted scene behind it: the opening is only the names and a seal
  // over that scene, and the scene itself builds in once the guest taps.
  painted?: boolean;
};

// While the opening covers the whole window, the page behind it does not scroll, so a guest
// who scrolls before tapping still starts at the top. In the editor's and admin's phone
// previews the opening fills only the frame, and the page around it keeps scrolling.
export function Gate(props: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = document.documentElement;
    const before = root.style.overflow;
    const sync = () => {
      const el = wrap.current?.firstElementChild;
      const r = el?.getBoundingClientRect();
      const covers = !!r && r.width >= window.innerWidth - 1 && r.height >= window.innerHeight - 1;
      root.style.overflow = covers ? "hidden" : before;
      return !!el;
    };
    sync();
    const id = window.setInterval(() => {
      if (!sync()) window.clearInterval(id);
    }, 250);
    return () => {
      window.clearInterval(id);
      root.style.overflow = before;
    };
  }, []);
  return (
    <div ref={wrap} style={{ display: "contents" }}>
      {/* The seal is on screen before the page's scripts have arrived, and on a slow connection
          a guest taps it in that gap. This runs with the HTML itself: it keeps that tap and marks
          the seal as pressed, and the opening plays as soon as the page is ready. */}
      <script dangerouslySetInnerHTML={{ __html: EARLY_TAP }} />
      <GateScreen {...props} />
    </div>
  );
}

const EARLY_TAP = `(function(){if(window.__inviteTap!==undefined)return;window.__inviteTap=0;document.addEventListener("click",function(e){var b=e.target&&e.target.closest&&e.target.closest("[data-invite-opening]");if(!b||window.__inviteReady)return;window.__inviteTap=1;b.setAttribute("data-pending","");},true);})();`;

declare global {
  interface Window { __inviteTap?: number; __inviteReady?: boolean }
}

// A sealed envelope over the page. Tapping the seal is the one user gesture browsers
// need before audio may start, so the reveal and the music begin together.
function GateScreen({ style, artwork, useArtworkReveal, english, seal, title, dateLine, hint, invitedLabel, onOpen, onRevealed, onDissolve, painted }: Props) {
  const reduceMotion = useReducedMotion();
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const [opening, setOpening] = useState(false);
  const [gone, setGone] = useState(false);
  const timer = useRef<number | null>(null);
  const loveLetter = useRef<LottieArtHandle>(null);
  const lotus = useRef<LottieArtHandle>(null);
  // A fixed id: there is one opening per page, and a tree-position id differs between server and browser.
  const hintId = "invite-opening-hint";
  // Opens once, however it is asked: the guest's tap, or a tap kept from before the page was ready.
  const started = useRef(false);
  const openRef = useRef<() => void>(() => {});
  // In the studio's preview: a colour or font change shows the page at once, where it is visible.
  const skipRef = useRef<() => void>(() => {});
  useEffect(() => {
    if (window.parent === window) return;
    const onMessage = (event: MessageEvent) => {
      if (event.origin === window.location.origin && event.data?.type === "invite-show-page") skipRef.current();
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);
  useEffect(() => {
    window.__inviteReady = true;
    if (window.__inviteTap) {
      window.__inviteTap = 0;
      openRef.current();
    }
  }, []);
  useEffect(() => () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
  }, []);
  const [sharpCover, setSharpCover] = useState(false);
  useEffect(() => {
    const src = ILLUSTRATED_REVEALS[artwork]?.before ?? MANDAPAM_ARTWORK[artwork];
    if (style !== "mandapam" || !useArtworkReveal || painted || !src) return;
    let cancelled = false;
    const fetchFull = () => {
      const image = new Image();
      image.onload = () => { if (!cancelled) setSharpCover(true); };
      image.src = src;
    };
    if (document.readyState === "complete") fetchFull();
    else window.addEventListener("load", fetchFull, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener("load", fetchFull);
    };
  }, [style, artwork, useArtworkReveal, painted]);
  const reveal = style === "mandapam" && useArtworkReveal && !painted ? ILLUSTRATED_REVEALS[artwork] : undefined;
  // A bundled painting shows its 720 px copy first, which on a slow connection arrives in a
  // fraction of the time; the full painting is fetched once the page has loaded and replaces it.
  const coverSrc = reveal?.before ?? (useArtworkReveal ? MANDAPAM_ARTWORK[artwork] : undefined);
  // The small pictures inside the opening (the letter in the envelope, the ticket) take the 360 px copy.
  const cover = coverSrc && useArtworkReveal ? {
    "--gate-cover": `url("${sharpCover ? coverSrc : artworkAt(coverSrc, 720)}")`,
    "--gate-small": `url("${artworkAt(MANDAPAM_ARTWORK[artwork], 360)}")`,
  } as React.CSSProperties : undefined;
  if (gone) return null;

  const open = () => {
    if (started.current) return;
    started.current = true;
    // Inside a preview on our own landing page: tell it the opening was tapped.
    if (window.parent !== window) window.parent.postMessage({ type: "invite-opened" }, window.location.origin);
    setOpening(true);
    onOpen();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }
    const stage = scope.current;
    const part = (name: keyof typeof styles) => "." + styles[name];
    // The celebration bursts from the object the guest tapped, a beat into its animation.
    const celebrate = (kind: OpeningBurst, from: keyof typeof styles, delay: number) => {
      const r = stage?.querySelector("." + styles[from])?.getBoundingClientRect();
      const origin = r && r.width ? { x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height / 2) / window.innerHeight } : undefined;
      window.setTimeout(() => burstOpening(kind, origin), delay);
    };
    const ease = "easeOut";
    // The opening fades away over the first page: the page starts its own entrance as the fade
    // begins, so the two overlap and the guest never looks at an empty screen in between.
    const dissolve = (at: number, duration: number) => {
      timer.current = window.setTimeout(() => onDissolve?.(), at * 1000);
      return [stage!, { opacity: 0 }, { duration, at }] as [HTMLElement, { opacity: number }, { duration: number; at: number }];
    };
    if (style === "curtain") {
      void animate([
        [part("stationery"), { opacity: 0, y: -12 }, { duration: .25, ease }],
        [part("sill"), { opacity: 0 }, { duration: .22, at: 0 }],
        [part("left"), { x: "-101%" }, { duration: .66, ease: "easeInOut", at: .1 }],
        [part("right"), { x: "101%" }, { duration: .66, ease: "easeInOut", at: .1 }],
      ]).then(finish);
    } else if (style === "mandapam" && stage && painted) {
      void animate([
        [part("paintedSeal"), { scale: [1, .9, 1.18], opacity: [1, 1, 0] }, { duration: .5, ease: [.3, .7, .3, 1] }],
        [part("mandapamHint"), { opacity: 0 }, { duration: .2, at: 0 }],
        [part("envelopeHeading"), { y: -14, opacity: 0 }, { duration: .45, at: .12, ease }],
        dissolve(.42, .3),
      ]).then(finish);
    } else if (style === "mandapam" && stage) {
      switch (reveal?.kind) {
        case "ticket":
          celebrate("travel", "ticketStub", 260);
          void animate([
            [part("ticketStub"), { x: [0, 9, 62], y: [0, -3, 34], rotate: [0, 3, 23], opacity: [1, 1, 0] }, { duration: .69, times: [0, .32, 1], ease: "easeInOut" }],
            [part("ticketBody"), { x: [0, -4, 0], rotate: [0, -3, 0] }, { duration: .5, ease, at: .14 }],
            [part("ticketStamp"), { scale: [1.3, .95, 1], rotate: [-16, -10], opacity: [0, 1, 1] }, { duration: .32, ease, at: .57 }],
            [part("ticketPlane"), { x: [0, 30, 340], y: [0, -6, -190], scale: [1, 1.06, .62], rotate: [0, -4, -12] }, { duration: 1.05, at: .18, ease: [.5, 0, .75, .4] }],
            dissolve(1.14, .32),
          ]).then(finish);
          break;
        case "scroll":
          celebrate("stars", "scrollSheet", 420);
          void animate([
            [part("scrollSheet"), { clipPath: ["inset(0 0 72%)", "inset(0 0 0%)"] }, { duration: .85, ease: [.27, .66, .24, 1] }],
            [part("scrollRoll"), { y: [0, 112], rotateX: [0, 220] }, { duration: .85, ease: [.27, .66, .24, 1], at: 0 }],
            [part("scrollHint"), { opacity: 0 }, { duration: .18, at: .14 }],
            [part("scrollMessage"), { opacity: [0, 1], y: [12, 0] }, { duration: .46, ease, at: .33 }],
            dissolve(1.16, .36),
          ]).then(finish);
          break;
        case "lamp":
          celebrate("embers", "lampFlameCenter", 260);
          void animate([
            [part("lampWash"), { opacity: [0, .9, .6] }, { duration: 1.2, at: .12, ease }],
            [part("lampHalo"), { opacity: [0, .72, 1], scale: [.6, 1.02, 1.38] }, { duration: .95, ease }],
            [part("lampShade"), { opacity: [.53, .35, 0] }, { duration: 1.02, at: .1, ease }],
            [part("lampFlameCenter"), { opacity: [0, 1, .72, 1], scaleY: [.15, 1.26, .87, 1.05] }, { duration: .67, at: .08, ease }],
            [part("lampFlameLeft"), { opacity: [0, 1, .78, 1], scaleY: [.15, 1.23, .86, 1.06] }, { duration: .63, at: .16, ease }],
            [part("lampFlameRight"), { opacity: [0, 1, .76, 1], scaleY: [.15, 1.3, .82, 1.04] }, { duration: .57, at: .23, ease }],
            [part("lampCaption"), { opacity: 0, y: -6 }, { duration: .25, at: 0 }],
            dissolve(1.45, .45),
          ]).then(finish);
          break;
        case "lotus":
          // The bud opens into a full bloom and the water ripples; petals scatter from it.
          void lotus.current?.playSegment(78, 150);
          celebrate("petals", "lotusBud", 520);
          void animate([
            [part("lotusCaption"), { opacity: 0 }, { duration: .2, at: 0 }],
            [part("lotusBud"), { scale: [1, .94, 1.16] }, { duration: 1.1, at: 0, ease }],
            dissolve(1.35, .45),
          ]).then(finish);
          break;
        case "letter":
          // The envelope opens and the hearts fly out; the page follows before it closes again.
          void loveLetter.current?.playSegment(0, 100);
          celebrate("hearts", "loveLetter", 450);
          void animate([
            [part("letterCaption"), { opacity: 0 }, { duration: .2, at: 0 }],
            [part("loveLetter"), { scale: [1, 1.12] }, { duration: 1.2, at: 0, ease }],
            dissolve(1.3, .42),
          ]).then(finish);
          break;
        case "gift":
          celebrate("party", "mandapamEnvelope", 430);
          void animate([
            ...giftOpening,
            [part("giftNote"), { opacity: 0 }, { duration: .2, at: 0 }],
            dissolve(1.55, .4),
          ]).then(finish);
          break;
        default:
          celebrate("wedding", "mandapamSeal", 520);
          void animate([
            [part("envelopeHeading"), { y: -12, opacity: 0 }, { duration: .24, at: 0, ease }],
            [part("mandapamHint"), { opacity: 0 }, { duration: .2, at: 0 }],
            [part("mandapamSeal"), { scale: [1, 1.12, .65], opacity: [1, 1, 0] }, { duration: .32, at: 0, ease }],
            [part("mandapamFold"), { rotateX: [0, 178] }, { duration: .52, ease: [.25, .72, .28, 1], at: .12 }],
            [part("mandapamFold"), { zIndex: 1 }, { duration: .01, at: .36 }],
            [part("envelopeLetter"), { y: ["0%", "-96%", "-112%"], scale: [0.96, 1.03, 1.04] }, { duration: .62, ease: [.22, .74, .28, 1], at: .42 }],
            [part("envelopePocket"), { y: [0, 10], opacity: [1, .35] }, { duration: .36, ease, at: .88 }],
            dissolve(1.28, .34),
          ]).then(finish);
      }
    } else timer.current = window.setTimeout(finish, 1700);
  };

  openRef.current = open;
  skipRef.current = () => {
    if (started.current) return;
    started.current = true;
    finish();
  };

  function finish() {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
    setGone(true);
    onRevealed?.();
  }

  if (style === "candles" || style === "scratch") {
    const Reveal = style === "candles" ? CandlesReveal : ScratchReveal;
    return (
      <Reveal
        title={title}
        dateLine={dateLine}
        invitedLabel={invitedLabel}
        hint={hint}
        onOpen={onOpen}
        onDone={() => {
          setGone(true);
          onRevealed?.();
        }}
      />
    );
  }

  if (style === "curtain") {
    return (
      <div ref={scope} className={styles.curtain} data-invitation-opening data-opening={opening}>
        <div className={styles.left} aria-hidden="true" />
        <div className={styles.right} aria-hidden="true" />
        <div className={styles.sill} aria-hidden="true" />
        <div className={styles.stationery}>
          <p className={styles.invited}>{invitedLabel}</p>
          <p className={styles.names}>{title}</p>
          {dateLine && <p className={styles.date}>{dateLine}</p>}
          <button type="button" data-invite-opening onClick={open} disabled={opening} className={styles.cta} aria-label="Open invitation">
            <span aria-hidden="true" className={styles.seal}>{seal}</span>
          </button>
          <p className={styles.hint}>{hint}</p>
        </div>
      </div>
    );
  }

  if (style === "mandapam") {
    return (
      <div ref={scope} className={styles.mandapam} style={cover} data-invitation-opening data-artwork={artwork} data-opening={opening} data-reveal-kind={reveal?.kind} data-painted={painted || undefined}>
        {painted ? (
          <div className={styles.paintedOpening}>
            <div className={styles.envelopeHeading}>
              <p className={styles.mandapamLabel}>{invitedLabel}</p>
              <p className={styles.mandapamNames}>{title}</p>
              {dateLine && <p className={styles.mandapamDate}>{dateLine}</p>}
            </div>
            <motion.button type="button" tabIndex={0} data-invite-opening onClick={open} disabled={opening} className={styles.paintedSeal}
              whileTap={reduceMotion ? undefined : { scale: .94 }} transition={{ duration: .15 }}
              aria-label="Open invitation" aria-describedby={hintId}>
              <span aria-hidden="true">{seal}</span>
            </motion.button>
            <p id={hintId} className={styles.mandapamHint}>{hint}</p>
          </div>
        ) : <>
        <div className={styles.mandapamArtwork} aria-hidden="true">
          {reveal?.kind === "ticket" && <span className={styles.ticketPlane}><LottieArt name="airplane-sky" loop className={styles.fill} /></span>}
          {reveal?.kind === "lamp" && <>
            <span className={styles.lampShade} /><span className={styles.lampHalo} /><span className={styles.lampWash} />
            <span className={styles.lampFlameLeft} />
            <span className={styles.lampFlameCenter} />
            <span className={styles.lampFlameRight} />
          </>}
        </div>
        <div className={styles.mandapamDetails}>
          <div className={styles.envelopeHeading}>
            <p className={styles.mandapamLabel}>{invitedLabel}</p>
            <p className={styles.mandapamNames}>{title}</p>
            {dateLine && <p className={styles.mandapamDate}>{dateLine}</p>}
          </div>
          <motion.button type="button" tabIndex={0} data-invite-opening onClick={open} disabled={opening} className={styles.mandapamEnvelope}
            whileTap={reduceMotion ? undefined : { scale: .97 }} transition={{ duration: .15 }}
            aria-label="Open invitation" aria-describedby={hintId}>
            {reveal?.kind === "ticket" && (
              <span className={styles.ticket}>
                <span className={styles.ticketBody}><strong>Wedding weekend</strong><small>Goa</small><span className={styles.ticketStamp} aria-hidden="true">Admit one</span></span>
                <span className={styles.ticketStub}>Tear here<span aria-hidden="true" /></span>
              </span>
            )}
            {reveal?.kind === "lamp" && <span className={styles.lampCaption}>Tap the lamp to light it</span>}
            {reveal?.kind === "scroll" && <>
              <span className={styles.scrollSheet}><span className={styles.scrollHint}>Unroll the invitation</span><span className={styles.scrollMessage}><strong>{title}</strong>{dateLine && <small>{dateLine}</small>}</span></span>
              <span className={styles.scrollRoll} aria-hidden="true" />
            </>}
            {reveal?.kind === "lotus" && <>
              <span className={styles.lotusBud}><LottieArt ref={lotus} name="lotus" rest={60} className={styles.fill} /></span>
              <span className={styles.lotusCaption}>Let the lotus bloom</span>
            </>}
            {reveal?.kind === "letter" && <>
              <span className={styles.loveLetter}><LottieArt ref={loveLetter} name="love-letter" className={styles.fill} /></span>
              <span className={styles.letterCaption}>Open the love letter</span>
            </>}
            {reveal?.kind === "gift" && <>
              <OpeningGift invitation={title} /><span className={styles.giftNote}>Open the gift</span>
            </>}
            {!reveal && <>
              <span className={styles.envelopeLetter} aria-hidden="true"><span>{invitedLabel}</span><strong>{title}</strong>{dateLine && <small>{dateLine}</small>}</span>
              <span className={styles.envelopePocket} aria-hidden="true" />
              <span className={styles.mandapamFold} aria-hidden="true" />
              <span className={styles.mandapamSeal} aria-hidden="true">{seal}</span>
            </>}
          </motion.button>
          <p id={hintId} className={reveal ? "sr-only" : styles.mandapamHint}>{english && reveal ? reveal.hint : hint}</p>
        </div>
        </>}
      </div>
    );
  }

  return (
    <div
      className={`gate fixed inset-0 z-50 flex flex-col items-center justify-center gap-8 px-4 ${opening ? "leaving" : ""}`}
      style={{ background: "radial-gradient(120% 90% at 50% 100%, color-mix(in srgb, var(--inv-bg) 92%, var(--inv-accent) 8%) 0%, var(--inv-bg-deep) 70%)" }}
    >
      <p className="eyebrow rise text-center">{invitedLabel}</p>

      <button
        type="button"
        data-invite-opening
        onClick={open}
        aria-label="Open the invitation and start the music"
        className={`envelope group relative w-[min(88vw,420px)] outline-none ${opening ? "opening" : ""}`}
        style={{ aspectRatio: "10 / 7" }}
      >
        <div className="absolute inset-x-[7%] top-[6%] h-[80%] rounded-sm" style={{ background: "var(--inv-ink)", boxShadow: "0 -6px 30px rgba(0,0,0,0.35)" }}>
          <div className="mt-[10%] px-6 text-center">
            <div className="display text-[clamp(1.3rem,4.6vw,2rem)] italic" style={{ color: "var(--inv-bg)" }}>
              {title}
            </div>
            <div className="mt-2 text-[0.62rem] uppercase tracking-[0.3em]" style={{ color: "var(--inv-accent-deep)" }}>
              {dateLine}
            </div>
          </div>
        </div>
        <div
          className="absolute inset-x-0 bottom-0 h-[62%]"
          style={{
            background: "linear-gradient(180deg, color-mix(in srgb, var(--inv-bg-deep) 70%, var(--inv-accent) 12%) 0%, var(--inv-bg-deep) 100%)",
            clipPath: "polygon(0 0, 50% 46%, 100% 0, 100% 100%, 0 100%)",
            boxShadow: "0 30px 60px rgba(0,0,0,0.5)",
          }}
        />
        <div className="hairline absolute inset-x-0 bottom-0 h-[62%] border border-t-0" />
        <div
          className="envelope-flap absolute inset-x-0 top-[38%] h-[46%]"
          style={{
            background: "linear-gradient(180deg, color-mix(in srgb, var(--inv-bg-deep) 60%, var(--inv-accent) 18%) 0%, var(--inv-bg-deep) 100%)",
            clipPath: "polygon(0 0, 100% 0, 50% 100%)",
            filter: "drop-shadow(0 8px 12px rgba(0,0,0,0.35))",
          }}
        />
        <div
          className="seal absolute left-1/2 top-[62%] flex aspect-square w-[19%] -translate-x-1/2 -translate-y-1/2 items-center justify-center whitespace-nowrap rounded-full transition-transform duration-300 group-hover:scale-105"
          style={{
            background: "radial-gradient(circle at 35% 30%, color-mix(in srgb, var(--inv-accent) 70%, white) 0%, var(--inv-accent) 40%, var(--inv-accent-deep) 100%)",
            boxShadow: "0 4px 14px rgba(0,0,0,0.45), inset 0 0 0 3px rgba(0,0,0,0.18)",
            color: "var(--inv-bg-deep)",
          }}
        >
          <span className="display text-[clamp(0.85rem,2.6vw,1.2rem)] font-medium tracking-wider">{seal}</span>
        </div>
      </button>

      <p className="rise rise-2 dim text-center text-sm">{hint}</p>
    </div>
  );
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useAnimate, useReducedMotion } from "motion/react";
import { ArrowRight, Music2, RotateCcw } from "lucide-react";
import { artworkSrc } from "@/lib/mandapam-artwork";
import { displayTitle } from "@/lib/themes";
import type { InviteConfig } from "@/lib/types";
import { CelebrationBurst } from "./CelebrationBurst";
import { burstOpening } from "@/lib/celebrate";
import { LottieArt, type LottieArtHandle } from "./LottieArt";
import { SurpriseLock } from "./Reveals";
import { createMusic, type MusicControl } from "./music";
import styles from "./birthday-surprise.module.css";

export function BirthdaySurprise({ config, preview }: { config: InviteConfig; preview?: boolean }) {
  const reduceMotion = useReducedMotion();
  const [stage, setStage] = useState<"gift" | "candles" | "letter">("gift");
  // The candles on the cake: lit until the guest taps the cake and blows them out.
  const [lit, setLit] = useState(true);
  const [blowing, setBlowing] = useState(false);
  const cake = useRef<LottieArtHandle>(null);
  async function blowOut() {
    if (!lit || blowing) return;
    setBlowing(true);
    await cake.current?.playSegment(58, 86); // the flames go out and the smoke rises
    setBlowing(false);
    setLit(false);
  }
  const [unlocked, setUnlocked] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const transitioning = useRef(false);
  const [playing, setPlaying] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const music = useRef<MusicControl | null>(null);
  const unlock = useCallback(() => setUnlocked(true), []);
  const { source, url, youtubeId, youtubeStart, credit } = config.music;

  useEffect(() => {
    const control = createMusic({ source, url, youtubeId, youtubeStart, credit });
    music.current = control;
    return () => { control.destroy(); music.current = null; };
  }, [source, url, youtubeId, youtubeStart, credit]);

  function go(next: typeof stage) {
    if (transitioning.current) return;
    const complete = () => {
      transitioning.current = false;
      setLeaving(false);
      setStage(next);
      window.scrollTo({ top: 0, behavior: "instant" });
      requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      complete();
      return;
    }
    transitioning.current = true;
    setLeaving(true);
    const content = [`.${styles.content}`, { opacity: 0, y: -7 }, { duration: .21, ease: "easeOut" }] as const;
    if (stage === "gift" && next === "candles") {
      window.setTimeout(() => burstOpening("party", { x: .5, y: .78 }), 380);
      void animate([
        [content[0], content[1], { ...content[2], at: 0 }],
        [`.${styles.gift} > span:last-child`, { opacity: 0 }, { duration: .18, at: 0 }],
        [`.${styles.ribbonLeft}`, { x: [0, -11, -46], y: [0, -8, 24], rotate: [0, -17, -39], opacity: [1, 1, 0] }, { duration: .55, ease: "easeOut", at: 0 }],
        [`.${styles.ribbonRight}`, { x: [0, 11, 46], y: [0, -8, 19], rotate: [0, 17, 38], opacity: [1, 1, 0] }, { duration: .55, ease: "easeOut", at: .03 }],
        [`.${styles.letterFlap}`, { rotateX: [0, 178] }, { duration: .52, ease: [.25, .72, .28, 1], at: .2 }],
        [`.${styles.letterFlap}`, { zIndex: 1 }, { duration: .01, at: .44 }],
        [`.${styles.letterInsert}`, { y: ["0%", "-96%", "-116%"], scale: [0.96, 1.03, 1.04] }, { duration: .64, ease: [.23, .73, .27, 1], at: .5 }],
        [`.${styles.gift}`, { opacity: 0 }, { duration: .29, at: 1.38 }],
      ]).then(complete);
    } else void animate(content[0], content[1], content[2]).then(complete);
  }

  function begin() {
    // Inside a preview on our own landing page: tell it the opening was tapped.
    if (window.parent !== window) window.parent.postMessage({ type: "invite-opened" }, window.location.origin);
    if (source !== "none" && !playing) {
      music.current?.play();
      setPlaying(true);
    }
    go("candles");
  }

  const title = displayTitle(config) || "For you";
  const photos = config.heroPhoto && !config.photos.some(photo => photo.url === config.heroPhoto)
    ? [{ url: config.heroPhoto, caption: "" }, ...config.photos]
    : config.photos;
  const locked = !preview && !unlocked && !!config.extras.unlockAt;
  return <main className={styles.page} lang={config.event.language}>
    {locked ? <SurpriseLock unlockAt={config.extras.unlockAt!} title={title} invitedLabel="A birthday surprise" onUnlock={unlock} /> : (
      <div ref={scope} className={styles.paper} data-stage={stage} style={{ "--surprise-art": `url("${artworkSrc(config.theme)}")` } as React.CSSProperties}>
        <div className={styles.content} key={stage}>
          <p className={styles.eyebrow}>{stage === "gift" ? config.texts.eyebrow : stage === "candles" ? "Make a wish" : "A letter for you"}</p>
          <h1 ref={heading} tabIndex={-1}>{stage === "candles" ? "One wish, three candles" : title}</h1>
          {stage === "gift" && <button type="button" className={styles.textButton} disabled={leaving}
            onClick={() => go("letter")}>Skip to the letter</button>}
          {stage === "candles" && <>
            <motion.button type="button" tabIndex={0} className={styles.cake} aria-label="Blow out the candles" aria-pressed={!lit}
              disabled={blowing} onClick={() => void blowOut()} whileTap={reduceMotion || !lit ? undefined : { scale: .96 }}>
              <LottieArt ref={cake} name="birthday-cake" rest={40} className={styles.cakeArt} />
            </motion.button>
            {!lit && <CelebrationBurst />}
            <p className={styles.note} aria-live="polite">{lit ? "Make a wish, then tap the cake to blow out the candles." : "Happy birthday!"}</p>
            <button type="button" className={styles.action} onClick={() => go("letter")}>
              {lit ? "Skip to the letter" : "Read your letter"} <ArrowRight size={15} />
            </button>
          </>}
          {stage === "letter" && <>
            <p className={styles.note}>{config.event.headline}</p>
            {config.story && <p className={styles.letter}>{config.story}</p>}
            {photos.length > 0 && <div className={styles.photos}>{photos.map(photo =>
              <img key={photo.url} src={photo.url} alt={photo.caption || ""} loading="lazy" />)}</div>}
            <button type="button" className={styles.textButton} onClick={() => { setLit(true); go("gift"); }}><RotateCcw size={15} /> Play again</button>
          </>}
        </div>
        {stage === "gift" && <motion.button
            tabIndex={0} type="button" data-invite-opening className={styles.gift} disabled={leaving}
          whileTap={reduceMotion ? undefined : { scale: .97 }} onClick={begin}>
          <span className={styles.letterEnvelope} aria-hidden="true">
            <span className={styles.letterInsert}><span>For you</span><strong>{title}</strong></span>
            <span className={styles.letterPocket} />
            <span className={styles.letterFlap} />
            <span className={styles.ribbonLeft} /><span className={styles.ribbonRight} />
          </span>
          <span>Open your gift</span>
        </motion.button>}
        {source !== "none" && stage !== "gift" && <button type="button" className={styles.music} aria-pressed={playing}
          onClick={() => {
            if (playing) music.current?.pause(); else music.current?.play();
            setPlaying(!playing);
          }}><Music2 size={15} /> {playing ? "Music on" : "Music off"}</button>}
      </div>
    )}
  </main>;
}

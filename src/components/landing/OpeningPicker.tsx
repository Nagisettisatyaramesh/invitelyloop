"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { ArrowRight, RotateCcw } from "lucide-react";
import type { InviteConfig } from "@/lib/types";
import { InvitationFrame } from "./InvitationFrame";
import { AnimatedEmoji } from "./AnimatedEmoji";
import shared from "@/app/landing.module.css";
import styles from "./discovery.module.css";

type Choice = { key: string; label: string; icon: string; iconRest?: number; filter: string; name: string; detail: string; sample: InviteConfig; poster: ReactNode };

export function OpeningPicker({ choices }: { choices: Choice[] }) {
  const [selection, setSelection] = useState({ index: 0, revision: 0 });
  const reduceMotion = useReducedMotion();
  const [ready, setReady] = useState(false);
  // A handwritten "tap to open" points at the preview until the visitor first taps inside it.
  const [tapped, setTapped] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onBlur = () => {
      // Clicking into the preview moves focus into its frame, which blurs this window.
      window.setTimeout(() => {
        const active = document.activeElement;
        if (active?.tagName === "IFRAME" && stage.current?.contains(active)) setTapped(true);
      }, 0);
    };
    // The invitation in the preview also says when its opening was tapped (reliable on touch).
    const onMessage = (event: MessageEvent) => {
      if (event.origin === location.origin && event.data?.type === "invite-opened") setTapped(true);
    };
    window.addEventListener("blur", onBlur);
    window.addEventListener("message", onMessage);
    return () => {
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("message", onMessage);
    };
  }, []);
  // Each tab's animated icon plays once when it is hovered and when it is chosen.
  const [plays, setPlays] = useState<number[]>(() => choices.map(() => 0));
  const playIcon = (index: number) => setPlays((p) => p.map((n, i) => (i === index ? n + 1 : n)));
  // The icons take turns: one plays to its end, a calm pause, then the next, so the grid is
  // always gently alive but never busy. Only while the section is on screen, never with
  // Reduce Motion.
  const section = useRef<HTMLElement>(null);
  const turnDone = useRef<() => void>(() => {});
  const turning = useRef(-1);
  useEffect(() => {
    const el = section.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    let next = 0;
    let visible = false;
    const turn = () => {
      if (!visible) return;
      turning.current = next;
      playIcon(next);
      next = (next + 1) % choices.length;
      // In case an icon has not loaded and never reports its end.
      timer = window.setTimeout(turn, 5000);
    };
    turnDone.current = () => {
      window.clearTimeout(timer);
      turning.current = -1;
      timer = window.setTimeout(turn, 1000);
    };
    const seen = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      window.clearTimeout(timer);
      if (visible) timer = window.setTimeout(turn, 900);
    }, { threshold: .25 });
    seen.observe(el);
    return () => {
      seen.disconnect();
      window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [choices.length]);
  useEffect(() => setReady(true), []);
  const current = choices[selection.index];
  if (!current) return null;

  return <section ref={section} className={styles.openingSection} id="openings" aria-labelledby="opening-title">
    <div className={shared.shell}>
      <div className={styles.openingLayout}>
        <div className={styles.openingControls}>
          <header className={styles.openingHeader}>
            <h2 id="opening-title">How your invitation <em>opens</em></h2>
            <p>Choose a style and try it in the preview.</p>
          </header>
          <motion.div key={current.key} className={styles.openingDetails} initial={reduceMotion ? false : { opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }} transition={{ duration: .22, ease: "easeOut" }}>
            <h3>{current.label}</h3>
            <p>{current.detail}</p>
            <p className={styles.openingLinks}>
              <Link className={styles.openingExample} href={`/templates/${current.key}`}>{current.name} <ArrowRight size={14} aria-hidden="true" /></Link>
              <Link className={styles.openingExample} href={`/templates?opening=${current.filter}`}>See matching designs</Link>
            </p>
          </motion.div>
          <div className={styles.openingTabs} role="group" aria-label="Opening styles">
            {choices.map((choice, index) => <button type="button" disabled={!ready} key={choice.key} aria-pressed={index === selection.index}
              onPointerEnter={() => playIcon(index)} onFocus={() => playIcon(index)}
              onClick={() => { setSelection({ index, revision: 0 }); playIcon(index); }}>
              {index === selection.index && <motion.span layoutId="selected-opening" className={styles.openingSelection}
                transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 36 }} aria-hidden="true" />}
              <span className={styles.openingTabLabel}><AnimatedEmoji src={choice.icon} rest={choice.iconRest} play={plays[index] ?? 0}
                onDone={() => { if (turning.current === index) turnDone.current(); }} />{choice.label}</span>
            </button>)}
          </div>
          <div className={styles.openingCopy}>
            <div className={styles.actions}>
              <Link className={styles.customize} href={`/templates/${current.key}/customize`}>Customize this design <ArrowRight size={15} aria-hidden="true" /></Link>
              <button type="button" disabled={!ready} className={styles.replay} aria-label="Replay opening" onClick={() => setSelection(value => ({ ...value, revision: value.revision + 1 }))}>
                <RotateCcw size={15} aria-hidden="true" /> Replay
              </button>
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={styles.tapNoteDown} data-hidden={tapped || undefined} src="/landing/tap-note-down.webp" width={240} height={349} alt="" aria-hidden="true" />
        </div>
        <div ref={stage} className={`${styles.stage} ${styles.openingStage}`}>
          <div className={styles.tapAnchor}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={styles.tapNoteSide} data-hidden={tapped || undefined} src="/landing/tap-note-side.webp" alt="" aria-hidden="true" />
          </div>
          <InvitationFrame key={`${current.key}-${selection.revision}`} title={`Try the ${current.label.toLowerCase()} opening`}
            config={current.sample} />
        </div>
      </div>
    </div>
  </section>;
}

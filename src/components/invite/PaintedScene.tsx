"use client";
import { useEffect, useRef, useState } from "react";
import type { Ceremony, PaintedSceneDef } from "@/lib/painted-scenes";
import { PetalsCanvas } from "./PetalsCanvas";

type Props = {
  def: PaintedSceneDef;
  // "rest": the opening is still closed, so only the painted backdrop shows behind it.
  // "play": the guest opened it, so the arch, trees and garland come in.
  // "still": no motion (reduced motion, or before the page script runs): everything shows.
  phase: "rest" | "play" | "still";
};

const CEREMONIES: Ceremony[] = ["haldi", "mehendi", "sangeet", "wedding", "reception"];

// A layer shows only once its image has actually loaded, so a slow or missing file is never
// drawn as a broken-image box. The ref covers images that finished before React hydrated.
function markLoaded(img: HTMLImageElement | null) {
  if (img?.complete && img.naturalWidth) img.dataset.loaded = "";
}
const loadProps = {
  ref: markLoaded,
  onLoad: (e: React.SyntheticEvent<HTMLImageElement>) => markLoaded(e.currentTarget),
};

// A painted scene fixed behind the invitation. The backdrop shows first; when the guest opens
// the invitation the arch drops in, the trees grow in from both edges and the garland falls
// into place. Scrolling moves the layers at slightly different speeds, and while a ceremony is
// on screen its own props (umbrellas for the haldi, a mandap for the wedding) stand on the
// courtyard floor.
export function PaintedScene({ def, phase }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const [ceremony, setCeremony] = useState<Ceremony | null>(null);
  // The props download in the order of the ceremonies, one after another, starting once the
  // guest is three screens from the first card: each is ready well before its card arrives on
  // a slow connection, and none of them weigh on the opening.
  const [order, setOrder] = useState<Ceremony[]>([]);
  const [started, setStarted] = useState(false);
  const [upto, setUpto] = useState(0);
  const advance = (i: number) => setUpto((n) => (n === i ? n + 1 : n));

  // Depth: each layer moves with the scroll at its own speed. One passive listener writes a
  // single custom property per frame; the layers read it in CSS.
  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        el.style.setProperty("--scroll", String(Math.min(window.scrollY, 1600)));
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.cancelAnimationFrame(raf);
    };
  }, []);

  // The ceremony on screen: the last schedule card whose top has passed 60% of the window.
  useEffect(() => {
    const cards = () => Array.from(document.querySelectorAll<HTMLElement>("[data-ceremony]"));
    let raf = 0;
    const pick = () => {
      raf = 0;
      const line = window.innerHeight * 0.6;
      let current: Ceremony | null = null;
      const all = cards();
      if (all[0] && all[0].getBoundingClientRect().top < window.innerHeight * 3) setStarted(true);
      // A ceremony holds the scene from when its card rises past the line until the next card
      // does; the last one gives way once the gap below it has scrolled by.
      all.forEach((card, i) => {
        const r = card.getBoundingClientRect();
        const last = i === all.length - 1;
        if (r.top < line && (!last || r.bottom + window.innerHeight * 0.75 > 0)) current = card.dataset.ceremony as Ceremony;
      });
      setCeremony(current);
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(pick);
    };
    setOrder([...new Set(cards().map((c) => c.dataset.ceremony as Ceremony))].filter((k) => CEREMONIES.includes(k)));
    pick();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={root} className="painted-scene" data-phase={phase} aria-hidden="true">
      { }
      <img className="ps-backdrop" src={def.backdrop} alt="" fetchPriority="high" decoding="async" {...loadProps} />
      {def.layers.filter((l) => l.place === "arch").map((l) => (
         
        <img key={l.src} className="ps-layer ps-arch" src={l.src} alt="" decoding="async" fetchPriority="low" {...loadProps} style={{ "--at": `${l.at}s` } as React.CSSProperties} />
      ))}
      <div className="ps-props">
        {started && order.slice(0, upto + 1).map((k, i) => (
           
          <img key={k} src={def.props[k]} alt="" decoding="async" data-on={k === ceremony} fetchPriority="low"
            ref={(img) => { if (img?.complete && img.naturalWidth) { markLoaded(img); advance(i); } }}
            onLoad={(e) => { markLoaded(e.currentTarget); advance(i); }}
            onError={() => advance(i)} />
        ))}
      </div>
      {def.layers.filter((l) => l.place !== "arch").map((l) => (
         
        <img key={l.src} className={`ps-layer ps-${l.place}`} src={l.src} alt="" decoding="async" fetchPriority="low" {...loadProps} style={{ "--at": `${l.at}s` } as React.CSSProperties} />
      ))}
      {phase === "play" && <PetalsCanvas sprites={def.petals} count={22} contained />}
    </div>
  );
}

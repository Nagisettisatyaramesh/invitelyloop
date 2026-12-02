"use client";
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";

type Anim = {
  goToAndStop: (frame: number, isFrame?: boolean) => void;
  playSegments: (segment: [number, number], force?: boolean) => void;
  resetSegments: (force: boolean) => void;
  play: () => void;
  pause: () => void;
  setSpeed: (speed: number) => void;
  addEventListener: (name: "complete" | "DOMLoaded", cb: () => void) => void;
  removeEventListener: (name: "complete", cb: () => void) => void;
  destroy: () => void;
};

export type LottieArtHandle = {
  // Plays frames `from` to `to` once and stays on `to`; resolves when it has finished (at once
  // with Reduce Motion on, or if the animation has not loaded).
  playSegment: (from: number, to: number) => Promise<void>;
};

type Props = {
  // Animation `/animations/<name>.json`, with a matching still `/animations/<name>.webp`
  // rendered at the `rest` frame.
  name: string;
  rest?: number;
  // Loop on its own (a gift jiggling, an airplane cruising) instead of resting.
  loop?: boolean;
  className?: string;
};

// Google's animated Noto emoji (CC BY 4.0) inside an invitation opening. The still shows
// straight from the page's HTML, so a slow connection never leaves an empty space; the live
// animation replaces it once the player and the file have loaded.
export const LottieArt = forwardRef<LottieArtHandle, Props>(function LottieArt({ name, rest = 0, loop = false, className }, ref) {
  const box = useRef<HTMLSpanElement>(null);
  const anim = useRef<Anim | null>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    void Promise.all([
      import("lottie-web/build/player/lottie_light"),
      fetch(`/animations/${name}.json`).then((r) => r.json()),
    ]).then(([{ default: lottie }, data]) => {
      if (cancelled || !box.current) return;
      const a = lottie.loadAnimation({ container: box.current, renderer: "svg", loop: loop && !reduce, autoplay: false, animationData: data }) as unknown as Anim;
      anim.current = a;
      a.addEventListener("DOMLoaded", () => {
        if (cancelled) return;
        if (loop && !reduce) a.play();
        else a.goToAndStop(rest, true);
        setLive(true);
      });
    }).catch(() => {});
    return () => {
      cancelled = true;
      anim.current?.destroy();
      anim.current = null;
    };
  }, [name, rest, loop]);

  useImperativeHandle(ref, () => ({
    playSegment: (from, to) => new Promise<void>((resolve) => {
      const a = anim.current;
      if (!a || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        a?.goToAndStop(to, true);
        resolve();
        return;
      }
      const done = () => {
        a.removeEventListener("complete", done);
        // Frames count from the start of a played segment; go back to the whole animation
        // before resting on the segment's last frame.
        a.resetSegments(true);
        a.goToAndStop(to, true);
        resolve();
      };
      a.addEventListener("complete", done);
      a.playSegments([from, to], true);
    }),
  }), []);

  return (
    <span className={className} aria-hidden="true" style={{ position: "relative", display: "inline-block" }}>
      { }
      <img src={`/animations/${name}.webp`} alt="" decoding="async"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: live ? 0 : 1 }} />
      <span ref={box} style={{ position: "absolute", inset: 0, opacity: live ? 1 : 0 }} />
    </span>
  );
});

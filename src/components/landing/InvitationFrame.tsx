"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { InviteConfig } from "@/lib/types";
import styles from "./discovery.module.css";

const PHONE_WIDTH = 390;

export function InvitationFrame({ config, title, poster, onEscape }: {
  config: InviteConfig;
  title: string;
  poster?: ReactNode;
  onEscape?: () => void;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const latest = useRef(config);
  const escape = useRef(onEscape);
  const [acknowledged, setAcknowledged] = useState(false);

  useEffect(() => {
    latest.current = config;
    if (acknowledged) frame.current?.contentWindow?.postMessage({ type: "invite-config", config }, location.origin);
  }, [config, acknowledged]);

  useEffect(() => {
    if (acknowledged) return;
    const send = () => frame.current?.contentWindow?.postMessage({ type: "invite-config", config: latest.current }, location.origin);
    send();
    const retry = window.setInterval(send, 200);
    const stop = window.setTimeout(() => window.clearInterval(retry), 15000);
    return () => {
      window.clearInterval(retry);
      window.clearTimeout(stop);
    };
  }, [acknowledged]);

  useEffect(() => { escape.current = onEscape; }, [onEscape]);

  // The frame is a whole second page: below the fold it loads only as the visitor scrolls near
  // it (the browser's own lazy loading starts far too early for this), the poster stands in.
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el || near) return;
    const watch = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) setNear(true);
    }, { rootMargin: "600px 0px" });
    watch.observe(el);
    return () => watch.disconnect();
  }, [near]);

  // The invitation is laid out at a real phone's width (390 px, as on a guest's phone) and
  // scaled down to fit the frame, so nothing is squeezed into a smaller viewport.
  useEffect(() => {
    const el = box.current;
    const iframe = frame.current;
    if (!el || !iframe) return;
    const fit = () => {
      const { clientWidth: w, clientHeight: h } = el;
      if (!w || !h) return;
      const scale = w / PHONE_WIDTH;
      iframe.style.width = `${PHONE_WIDTH}px`;
      iframe.style.height = `${h / scale}px`;
      iframe.style.transform = `scale(${scale})`;
    };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    function receive(event: MessageEvent) {
      if (event.origin !== location.origin || event.source !== frame.current?.contentWindow) return;
      if (event.data?.type === "preview-ready") {
        frame.current?.contentWindow?.postMessage({ type: "invite-config", config: latest.current }, location.origin);
      }
      if (event.data?.type === "preview-rendered") {
        // Wait for fonts inside the iframe to settle so switching openings never flashes fallback fonts.
        const fonts = frame.current?.contentDocument?.fonts;
        if (fonts?.ready) {
          let done = false;
          const finish = () => { if (!done) { done = true; setAcknowledged(true); } };
          const cap = window.setTimeout(finish, 420);
          fonts.ready.then(() => { window.clearTimeout(cap); finish(); }).catch(finish);
        } else {
          setAcknowledged(true);
        }
      }
      if (event.data?.type === "preview-escape") escape.current?.();
    }
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, []);

  return <div ref={box} className={styles.frame} data-ready={acknowledged}>
    <div className={styles.poster} aria-hidden="true">{poster}</div>
    <iframe ref={frame} title={title} src={near ? "/preview?display=1" : undefined} tabIndex={acknowledged ? 0 : -1} />
  </div>;
}

"use client";

import { useEffect, useRef, useState } from "react";
import Link from "@/components/Link";
import { ArrowLeft, ChevronLeft, ChevronRight, Monitor, RotateCcw, Smartphone } from "lucide-react";
import type { InviteConfig } from "@/lib/types";
import { Invitation } from "@/components/invite/Invitation";
import shared from "@/app/landing.module.css";
import styles from "@/app/templates/templates.module.css";

// A phone screen (390 x 844) plus the bezel around it.
const PHONE_W = 390 + 20;
const PHONE_H = 844 + 20;

type Neighbor = { href: string; name: string };

type Props = {
  config: InviteConfig;
  template: { key: string; name: string };
  galleryHref: string;
  previous?: Neighbor;
  next?: Neighbor;
};

export function TemplatePreview({ config, template, galleryHref, previous, next }: Props) {
  const [revision, setRevision] = useState(0);
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");
  const sample = useRef<HTMLDivElement>(null);
  // The phone view is a real phone (390 x 844 inside the bezel), scaled down to fit the window,
  // so it keeps a phone's proportions on any screen.
  const stage = useRef<HTMLDivElement>(null);
  const [phoneScale, setPhoneScale] = useState(1);
  useEffect(() => {
    if (viewport !== "mobile" || !stage.current) return;
    const el = stage.current;
    const fit = () => {
      const r = el.getBoundingClientRect();
      const h = window.innerHeight - r.top - 56;
      const w = r.width - 32;
      setPhoneScale(Math.max(0.4, Math.min(1, h / PHONE_H, w / PHONE_W)));
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [viewport]);

  useEffect(() => {
    if (revision > 0 && viewport === "desktop") {
      sample.current?.querySelector<HTMLButtonElement>("[data-invite-opening]")?.focus({ preventScroll: true });
    }
  }, [revision, viewport]);

  function replay() {
    const { pathname, search, hash } = window.location;
    if (hash) window.history.replaceState(window.history.state, "", pathname + search);
    window.scrollTo({ top: 0, behavior: "instant" });
    setRevision(value => value + 1);
  }

  return (
    <div className={styles.previewPage}>
      <header className={`${shared.page} ${styles.toolbar}`}>
        <div className={`${shared.shell} ${styles.toolbarInner}`}>
          <Link href={galleryHref} className={styles.back} aria-label="Templates"><ArrowLeft size={17} aria-hidden="true" /> <span>Templates</span></Link>
          <div className={styles.previewTitle}><strong>{template.name}</strong><span>Interactive sample</span></div>
          <div className={styles.toolbarActions}>
            <div className={styles.deviceSwitch} role="group" aria-label="Preview viewport">
              <button type="button" aria-pressed={viewport === "mobile"} onClick={() => setViewport("mobile")} title="Mobile guest view">
                <Smartphone size={15} aria-hidden="true" /><span>Phone</span>
              </button>
              <button type="button" aria-pressed={viewport === "desktop"} onClick={() => setViewport("desktop")} title="Full screen view">
                <Monitor size={15} aria-hidden="true" /><span>Full</span>
              </button>
            </div>
            <nav aria-label="Browse template previews" className={styles.previewNav}>
              {previous && <Link href={previous.href} aria-label={`Previous template: ${previous.name}`}><ChevronLeft size={20} aria-hidden="true" /></Link>}
              {next && <Link href={next.href} aria-label={`Next template: ${next.name}`}><ChevronRight size={20} aria-hidden="true" /></Link>}
            </nav>
            {config.theme.layout !== "website" && (
              <button type="button" className={styles.replay} onClick={replay} aria-label="Replay opening" title="Replay opening">
                <RotateCcw size={17} aria-hidden="true" /><span>Replay</span>
              </button>
            )}
            <Link href={`/templates/${template.key}/customize`} className={shared.primary}>Customize</Link>
          </div>
        </div>
      </header>
      {viewport === "mobile" ? (
        <div ref={stage} className={styles.mobileStage}>
          <div className={styles.mobileFit} style={{ width: PHONE_W * phoneScale, height: PHONE_H * phoneScale }}>
          <div className={styles.mobileBezel} style={{ transform: `scale(${phoneScale})` }}>
            <iframe
              key={`${template.key}-${revision}`}
              src={`/templates/${template.key}?embed=1`}
              title={`${template.name} mobile preview`}
            />
          </div>
          </div>
        </div>
      ) : (
        <div ref={sample}>
          <Invitation key={revision} config={config} slug={`template-${template.key}`} preview />
        </div>
      )}
    </div>
  );
}

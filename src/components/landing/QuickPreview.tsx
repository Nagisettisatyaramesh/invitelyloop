"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "@/components/Link";
import { ArrowRight, RotateCcw, X } from "lucide-react";
import type { Template } from "@/lib/templates";
import { sampleFromTemplate } from "@/lib/templates";
import { draftKey } from "@/lib/template-draft";
import { InvitationFrame } from "./InvitationFrame";
import shared from "@/app/landing.module.css";
import styles from "./discovery.module.css";

export function QuickPreview({ template, query, poster, close }: {
  template: Template;
  query: string;
  poster: ReactNode;
  close: () => void;
}) {
  const [sample] = useState(() => sampleFromTemplate(template));
  const [names, setNames] = useState({ name1: "", name2: "" });
  const [revision, replay] = useState(0);
  const [error, setError] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const opener = document.activeElement;
    const element = dialog.current;
    const overflow = document.documentElement.style.overflow;
    element?.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => {
      element?.close();
      document.documentElement.style.overflow = overflow;
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
    };
  }, []);

  const useDesign = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (!names.name1.trim() && !names.name2.trim()) return;
    const storageKey = draftKey(template.key);
    try {
      const previous = JSON.parse(sessionStorage.getItem(storageKey) || "{}");
      const updates = Object.fromEntries(Object.entries(names).filter(([, value]) => value.trim()));
      sessionStorage.setItem(storageKey, JSON.stringify({ ...previous, ...updates }));
    } catch {
      event.preventDefault();
      setError(true);
    }
  };

  return <dialog ref={dialog} aria-labelledby="quick-preview-title" onCancel={event => { event.preventDefault(); close(); }}
    onClick={event => { if (event.target === event.currentTarget) {
      const rect = event.currentTarget.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) close();
    } }} className={`${shared.page} ${styles.dialog}`}>
    <div className={styles.dialogBar}>
      <h2 id="quick-preview-title">{template.name}</h2>
      <button type="button" onClick={close} aria-label="Close preview" autoFocus><X size={20} /></button>
    </div>
    <div className={styles.dialogBody}>
      <div className={styles.stage}>
        <InvitationFrame key={revision} title={`Live preview of ${template.name}`} poster={poster}
          onEscape={close} config={{ ...sample, hosts: { ...sample.hosts, name1: names.name1.trim() || sample.hosts.name1, name2: names.name2.trim() || sample.hosts.name2 } }} />
      </div>
      <div className={styles.dialogControls}>
        <p>{template.blurb}</p>
        <fieldset className={styles.nameFields}>
          <legend>Try it with your names</legend>
          <label> {sample.hosts.name2 ? "First name" : "Name or event title"}
            <input maxLength={80} placeholder={sample.hosts.name1} value={names.name1} onChange={event => setNames({ ...names, name1: event.target.value })} />
          </label>
          {sample.hosts.name2 && <label>Second name
            <input maxLength={80} placeholder={sample.hosts.name2} value={names.name2} onChange={event => setNames({ ...names, name2: event.target.value })} />
          </label>}
        </fieldset>
        <div className={styles.actions}>
          <Link className={shared.primary} href={`/templates/${template.key}/customize`} onClick={useDesign}>Customize this design <ArrowRight size={16} /></Link>
          <button type="button" className={shared.secondary} onClick={() => replay(value => value + 1)}><RotateCcw size={15} /> Replay</button>
        </div>
        <Link className={styles.textLink} href={`/templates/${template.key}${query}`}>Open full sample</Link>
        {error && <p role="alert">Enable session storage to carry these names into the studio.</p>}
      </div>
    </div>
  </dialog>;
}

"use client";

import { useState } from "react";
import Link from "@/components/Link";
import { ArrowUpRight, CalendarDays } from "lucide-react";
import { MANDAPAM_ARTWORK, artworkAt } from "@/lib/mandapam-artwork";
import styles from "@/app/landing.module.css";

const previews = [
  {
    key: "west-godavari-courtyard-pelli",
    occasion: "Wedding",
    name: "Satya & Harini",
    line: "With our elders’ blessings",
    when: "21 November 2027 · Bhimavaram",
    artwork: "andhra-godavari",
    badgeTitle: "Muhurtham · 10:42 AM",
    badgeSub: "Mango Courtyard",
  },
  {
    key: "birthday",
    occasion: "Birthday",
    name: "Kiaan turns one",
    line: "Come celebrate with us",
    when: "8 November 2027 · Kochi",
    artwork: "birthday",
    badgeTitle: "Cake cutting · 6:00 PM",
    badgeSub: "The Garden Room, Kochi",
  },
  {
    key: "engagement",
    occasion: "Engagement",
    name: "Sara & Neil",
    line: "We’re getting engaged",
    when: "30 January 2027 · Bengaluru",
    artwork: "engagement",
    badgeTitle: "Ring ceremony · 7:00 PM",
    badgeSub: "The Leela Palace",
  },
] as const;

export function HeroPreview() {
  const [selected, setSelected] = useState(0);
  const { key, occasion, name, line, when, artwork, badgeTitle, badgeSub } = previews[selected];

  return (
    <div className={styles.preview} data-theme={key}>
      <div className={styles.previewBar}>
        <div className={styles.previewOptions} role="group" aria-label="Preview an occasion">
          {previews.map((preview, index) => (
            <button key={preview.key} type="button" aria-pressed={index === selected} onClick={() => setSelected(index)}>
              {preview.occasion}
            </button>
          ))}
        </div>
      </div>
      <div className={styles.previewStage}>
        <div className={styles.previewPattern} aria-hidden="true" />
        {/* The ceremony badge stays attached to the phone. */}
        <div className={styles.previewDevice}>
          <div className={`${styles.floatPill} ${styles.floatTopLeft}`} aria-hidden="true">
            <span className={styles.floatPillIcon}><CalendarDays size={14} strokeWidth={1.8} /></span>
            <div>
              <strong>{badgeTitle}</strong>
              <span>{badgeSub}</span>
            </div>
          </div>
          <div className={styles.previewPhone} key={key}>
            {/* The phone's painting is the largest thing on the first screen; as a CSS background the
                browser would find it only after the styles. */}
            <link rel="preload" as="image" href={artworkAt(MANDAPAM_ARTWORK[artwork], 720)} fetchPriority="high" />
            <div className={styles.previewArtwork} aria-hidden="true" style={{ backgroundImage: `url("${artworkAt(MANDAPAM_ARTWORK[artwork], 720)}")` }} />
            <div className={styles.previewInvitation}>
              <p className={styles.previewKicker}>{line}</p>
              <p className={styles.previewNames}>{name}</p>
              <span className={styles.previewRule} aria-hidden="true" />
              <p>{when}</p>
            </div>
          </div>
        </div>
      </div>
      <div className={styles.previewFooter}>
        <span aria-live="polite">{occasion} sample</span>
        <Link href={`/templates/${key}`}>Open full invitation <ArrowUpRight size={16} aria-hidden="true" /></Link>
      </div>
    </div>
  );
}

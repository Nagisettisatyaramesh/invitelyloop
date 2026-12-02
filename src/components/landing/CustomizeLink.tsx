import Link from "next/link";
import { SlidersHorizontal } from "lucide-react";
import styles from "./customize-link.module.css";

// A card that carries a CustomizeLink: the link is placed against it.
export const customizeItem = styles.item;

// Opens the customization studio with this design. Sits beside a card's own preview link (a
// link cannot hold another link), placed over the card's artwork.
export function CustomizeLink({ templateKey, name }: { templateKey: string; name: string }) {
  return (
    <Link prefetch={false} href={`/templates/${templateKey}/customize`} className={styles.onArt} aria-label={`Customize ${name}`}>
      <SlidersHorizontal size={13} strokeWidth={2} aria-hidden="true" /> Customize
    </Link>
  );
}

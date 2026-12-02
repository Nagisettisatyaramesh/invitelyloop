import Link from "next/link";
import { Pencil } from "lucide-react";
import styles from "./customize-link.module.css";

// A card that carries a CustomizeLink: the link is placed against it.
export const customizeItem = styles.item;

// A small pencil on a template card that opens the customization studio with this design. It sits
// beside the card's own preview link (a link cannot hold another link), over the artwork's corner.
export function CustomizeLink({ templateKey, name }: { templateKey: string; name: string }) {
  return (
    <Link prefetch={false} href={`/templates/${templateKey}/customize`} className={styles.onArt}
      aria-label={`Customize ${name}`} title="Customize this design">
      <Pencil size={15} strokeWidth={1.9} aria-hidden="true" />
    </Link>
  );
}

import type { InviteConfig } from "@/lib/types";
import { artworkAt, artworkSrc, ILLUSTRATED_REVEALS, MANDAPAM_ARTWORK } from "@/lib/mandapam-artwork";
import { PAINTED_SCENES } from "@/lib/painted-scenes";

// The pictures on an invitation's first screen. The opening's paintings are CSS backgrounds, which
// a browser finds only after the styles have loaded. Mirrors what Gate.tsx shows.
function firstScreenImages(c: InviteConfig): string[] {
  if (c.theme.layout === "website" || c.theme.opening !== "mandapam") return [];
  if (c.theme.openingArtUrl) return [artworkSrc(c.theme)];
  const art = c.theme.openingArt;
  const painted = !!PAINTED_SCENES[art];
  const reveal = painted ? undefined : ILLUSTRATED_REVEALS[art];
  return [
    // The painting behind the opening, its 720 px copy first.
    ...(painted ? [] : [artworkAt(reveal?.before ?? MANDAPAM_ARTWORK[art], 720)]),
    // The letter in the envelope, or the ticket.
    ...(!reveal || reveal.kind === "ticket" ? [artworkAt(MANDAPAM_ARTWORK[art], 360)] : []),
  ];
}

// Put first in the page that shows the invitation. Pages that wait on the database send their
// <head> before rendering, too late for react-dom's preload(); a <link> at the top of the body is
// still found by the browser's preload scanner before anything else downloads.
export function FirstScreenImages({ config }: { config: InviteConfig }) {
  return firstScreenImages(config).map((href) => <link key={href} rel="preload" as="image" href={href} fetchPriority="high" />);
}

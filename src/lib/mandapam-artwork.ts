export const MANDAPAM_ARTWORK = {
  garba: "/landing/garba-courtyard.webp",
  chettinad: "/landing/chettinad-courtyard.webp",
  nikah: "/landing/moonlit-jasmine.webp",
  jasmine: "/landing/jasmine-courtyard.webp",
  indigo: "/landing/indigo-brass.webp",
  weekend: "/landing/wedding-weekend.webp",
  corporate: "/landing/city-forum.webp",
  temple: "/landing/telugu-mandapam.webp",
  marigold: "/landing/telugu-marigold.webp",
  lotus: "/landing/telugu-lotus.webp",
  banana: "/landing/telugu-banana.webp",
  engagement: "/landing/illustrated-engagement.webp",
  birthday: "/landing/illustrated-birthday.webp",
  housewarming: "/landing/illustrated-housewarming.webp",
  baby: "/landing/illustrated-baby-shower.webp",
  anniversary: "/landing/illustrated-anniversary.webp",
  jaipur: "/landing/jaipur-haveli.webp",
  kerala: "/landing/kerala-kasavu.webp",
  starlight: "/landing/sangeet-starlight.webp",
  cradle: "/landing/naming-cradle.webp",
  anandKaraj: "/landing/anand-karaj.webp",
  gayeHolud: "/landing/gaye-holud.webp",
  marathiWedding: "/landing/marathi-wedding.webp",
  gujaratiPithi: "/landing/gujarati-pithi.webp",
  walima: "/landing/walima.webp",
  goanRoce: "/landing/goan-roce.webp",
  assameseBiya: "/landing/assamese-biya.webp",
  odiaWedding: "/landing/odia-wedding.webp",
  goaWeekend: "/landing/goa-weekend.webp",
  nextChapter: "/landing/the-next-chapter.webp",
  silkJasmine: "/landing/silk-and-jasmine.webp",
  kolamBrass: "/landing/kolam-and-brass.webp",
  bangles: "/landing/bangles-and-blessings.webp",
  henna: "/landing/henna-courtyard.webp",
  confettiBox: "/landing/confetti-box.webp",
  birthdayLetter: "/landing/birthday-letter.webp",
  afterDark: "/landing/after-dark.webp",
  openInvitation: "/landing/open-invitation.webp",
  "andhra-godavari": "/landing/west-godavari-courtyard-pelli.webp",
  "andhra-budhiti": "/landing/budhiti-brass-muhurtham.webp",
  "andhra-mangalagiri": "/landing/mangalagiri-weave-pelli.webp",
  "andhra-kondapalli": "/landing/kondapalli-cradle.webp",
  "andhra-dharmavaram": "/landing/dharmavaram-pattu-pelli.webp",
  "andhra-venkatagiri": "/landing/venkatagiri-weave-wedding.webp",
} as const;

export type MandapamArtwork = keyof typeof MANDAPAM_ARTWORK;

// Paintings the invitation's first screen sits on (the scene skin): `clear` is the band of the
// painting, top to bottom as fractions of its height, with no drawing in it (measured on the
// part a phone shows), where the names, date and buttons go. The text colours suit the painting
// rather than the palette, so a dark palette never puts cream text on a cream painting.
export type SceneLayout = { clear: [number, number]; ink: string; dim: string; accent: string; accentDeep: string };
export const SCENE_LAYOUTS: Partial<Record<MandapamArtwork, SceneLayout>> = {
  anniversary: { clear: [.11, .73], ink: "#4a1a1f", dim: "#7d5148", accent: "#a8323a", accentDeep: "#8a2630" },
  baby: { clear: [.13, .6], ink: "#2f2547", dim: "#6f6488", accent: "#8a63bd", accentDeep: "#6b4a99" },
  birthday: { clear: [.17, .7], ink: "#2b2340", dim: "#6f6785", accent: "#e8553d", accentDeep: "#b93e2b" },
  corporate: { clear: [.04, .62], ink: "#f5f1e8", dim: "#cfd6dc", accent: "#f0c674", accentDeep: "#e0b85c" },
  cradle: { clear: [.55, 1], ink: "#4a2410", dim: "#8a6242", accent: "#d47a16", accentDeep: "#a85c0c" },
  housewarming: { clear: [.15, .55], ink: "#25301f", dim: "#65705a", accent: "#7d9a5f", accentDeep: "#5c7842" },
};

type IllustratedReveal = {
  kind: "ticket" | "scroll" | "lamp" | "gift" | "letter" | "lotus";
  name: string;
  hint: string;
  // The same artwork before the opening's tap (the brass lamp with unlit wicks); the page
  // behind keeps the finished artwork, so what the guest lit stays lit.
  before?: string;
};

export const ILLUSTRATED_REVEALS: Partial<Record<MandapamArtwork, IllustratedReveal>> = {
  goaWeekend: { kind: "ticket", name: "Travel ticket", hint: "Detach the ticket stub to open the invitation." },
  nextChapter: { kind: "scroll", name: "Parchment scroll", hint: "Unroll the parchment to open the invitation." },
  kolamBrass: { kind: "lamp", name: "Light the lamp", hint: "Tap the lamp to light it and open the invitation.", before: "/landing/kolam-and-brass-unlit.webp" },
  confettiBox: { kind: "gift", name: "Gift box", hint: "Tap the gift to open the invitation." },
  lotus: { kind: "lotus", name: "Lotus bloom", hint: "Tap the lotus bud to let it bloom and open the invitation." },
  engagement: { kind: "letter", name: "Love letter", hint: "Tap the love letter to open the invitation." },
};

export const MANDAPAM_ARTWORK_LABELS: Record<MandapamArtwork, string> = {
  garba: "Garba courtyard and mirror work",
  chettinad: "Chettinad courtyard and kolam",
  nikah: "Moonlit jaali and jasmine",
  jasmine: "Jasmine courtyard",
  indigo: "Indigo and brass lamps",
  weekend: "Ivory and oxblood stationery",
  corporate: "Convention centre",
  temple: "Temple courtyard",
  marigold: "Marigold garlands",
  lotus: "Lotus garden",
  banana: "Banana leaf and jasmine",
  engagement: "Bougainvillea and jasmine",
  birthday: "Birthday bunting",
  housewarming: "Traditional doorway",
  baby: "Cradle and blossoms",
  anniversary: "Hibiscus and brass lamps",
  jaipur: "Jaipur haveli jharokha",
  kerala: "Kerala kasavu and nilavilakku",
  starlight: "Starlight sangeet arch",
  cradle: "Swarna wooden cradle",
  anandKaraj: "Phulkari floral canopy",
  gayeHolud: "Marigolds and alpana",
  marathiWedding: "Paithani border and peacocks",
  gujaratiPithi: "Bandhani and turmeric",
  walima: "Indigo jaali courtyard",
  goanRoce: "Goan courtyard and coconut palms",
  assameseBiya: "Gamosa border and brass xorai",
  odiaWedding: "Pattachitra-inspired wedding border",
  goaWeekend: "Goa coast and ticket",
  nextChapter: "Parchment scroll and fountain pen",
  silkJasmine: "Mulberry silk and jasmine",
  kolamBrass: "Kolam and brass lamp",
  bangles: "Glass bangles and petals",
  henna: "Henna and marigolds",
  confettiBox: "Confetti and striped gift box",
  birthdayLetter: "Sweet peas and a ribbon-tied letter",
  afterDark: "Midnight art deco",
  openInvitation: "Ivory and olive stationery",
  "andhra-godavari": "West Godavari courtyard and toran",
  "andhra-budhiti": "Budhiti engraved brass and lamps",
  "andhra-mangalagiri": "Mangalagiri red and ivory cotton",
  "andhra-kondapalli": "Kondapalli wooden toys and cradle",
  "andhra-dharmavaram": "Dharmavaram garnet and gold silk",
  "andhra-venkatagiri": "Venkatagiri ivory and zari weave",
};

// Only artwork uploaded to our own backend may be used as an uploaded opening scene.
// Files admins upload (src/app/files/[name]/route.ts): /files/<24 letters and digits>.<type>.
export const UPLOADED_FILE = /^\/files\/[A-Za-z0-9]{24}\.(jpg|png|webp)$/;

export function uploadedArtwork(value: unknown): string | undefined {
  return typeof value === "string" && UPLOADED_FILE.test(value) ? value : undefined;
}

// The image behind the illustrated opening: an uploaded one, or one of the bundled scenes.
export function artworkSrc(theme: { openingArt: MandapamArtwork; openingArtUrl?: string }): string {
  return uploadedArtwork(theme.openingArtUrl) ?? MANDAPAM_ARTWORK[theme.openingArt] ?? MANDAPAM_ARTWORK.temple;
}

export function mandapamArtwork(value: unknown): MandapamArtwork {
  return typeof value === "string" && Object.hasOwn(MANDAPAM_ARTWORK, value)
    ? value as MandapamArtwork
    : "temple";
}

// Smaller copies of the bundled paintings (scripts/artwork-sizes.mjs): 360, 540 and 720 px wide,
// beside the 1024 px original. Uploaded artwork has none and is used as it is.
const SIZED_WIDTHS = [360, 540, 720] as const;
const sizedName = (src: string) => /^\/landing\/([\w-]+)\.webp$/.exec(src)?.[1];
const bundled = new Set<string>([...Object.values(MANDAPAM_ARTWORK), ...Object.values(ILLUSTRATED_REVEALS).flatMap((r) => (r?.before ? [r.before] : []))]);

// For <img srcSet>: every size, so the browser picks the one the card needs.
export function artworkSrcSet(src: string): string | undefined {
  const name = bundled.has(src) && sizedName(src);
  return name ? [...SIZED_WIDTHS.map((w) => `/landing/sizes/${name}-${w}.webp ${w}w`), `${src} 1024w`].join(", ") : undefined;
}

// One size, for a CSS background that is shown small (or as a quick first layer).
export function artworkAt(src: string, width: (typeof SIZED_WIDTHS)[number]): string {
  const name = bundled.has(src) && sizedName(src);
  return name ? `/landing/sizes/${name}-${width}.webp` : src;
}

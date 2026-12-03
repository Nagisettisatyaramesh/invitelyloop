// Smaller copies of the template paintings (public/landing/sizes): a gallery card is 170-300 px
// wide and the home page's chips 30 px, so they need nothing like the 1024 px original. The
// pages pick a size with srcset (a phone usually takes the 540 px copy for a gallery card) (artworkSrcSet in src/lib/mandapam-artwork.ts). Static files
// work the same everywhere, with no image service.
// Run after adding or changing artwork: node scripts/artwork-sizes.mjs
import { readFileSync, mkdirSync, existsSync } from "node:fs";
import sharp from "sharp";

export const WIDTHS = [360, 540, 720];
const source = readFileSync(new URL("../src/lib/mandapam-artwork.ts", import.meta.url), "utf8");
const paths = [...new Set(source.match(/"\/landing\/[\w-]+\.webp"/g).map((s) => s.slice(1, -1)))];
const out = new URL("../public/landing/sizes/", import.meta.url);
mkdirSync(out, { recursive: true });
let written = 0;
for (const path of paths) {
  const file = new URL(`../public${path}`, import.meta.url);
  if (!existsSync(file)) continue;
  const name = path.split("/").pop().replace(/\.webp$/, "");
  for (const width of WIDTHS) {
    await sharp(file.pathname).resize({ width, withoutEnlargement: true }).webp({ quality: 65, effort: 6, smartSubsample: true }).toFile(new URL(`${name}-${width}.webp`, out).pathname);
    written++;
  }
}
console.log(`${written} copies of ${paths.length} paintings written to public/landing/sizes`);

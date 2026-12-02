// Link-preview copies of the template paintings: WhatsApp and other apps show a shared
// invitation with its painting beside the names (src/app/templates/[key]/og). The preview
// renderer reads JPEG, not WebP, so each painting is kept here as a 420×630 JPEG.
// Run after adding or changing artwork: node scripts/og-artwork.mjs
import { readFileSync, mkdirSync, existsSync } from "node:fs";
import sharp from "sharp";

const source = readFileSync(new URL("../src/lib/mandapam-artwork.ts", import.meta.url), "utf8");
const paths = [...new Set(source.match(/"\/[\w/-]+\.webp"/g).map((s) => s.slice(1, -1)))];
const out = new URL("../public/og/", import.meta.url);
mkdirSync(out, { recursive: true });
for (const path of paths) {
  const file = new URL(`../public${path}`, import.meta.url);
  if (!existsSync(file)) continue;
  const name = path.split("/").pop().replace(/\.webp$/, ".jpg");
  await sharp(file.pathname).resize(420, 630, { fit: "cover", position: "centre" }).jpeg({ quality: 80, mozjpeg: true }).toFile(new URL(name, out).pathname);
}
console.log(`${paths.length} paintings written to public/og`);

// Writes the small UI icons the gallery shows as CSS masks (public/ui), from lucide-react:
// node scripts/ui-icons.mjs public/ui
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Pencil, ArrowUpRight } from "lucide-react";
import fs from "node:fs";
const out = process.argv[2];
fs.mkdirSync(out, { recursive: true });
for (const [name, Icon, w] of [["pencil", Pencil, 1.9], ["arrow-up-right", ArrowUpRight, 1.7]]) {
  // A mask: only the shape matters, so it is drawn in black and coloured by CSS.
  const svg = renderToStaticMarkup(createElement(Icon, { size: 24, strokeWidth: w, color: "#000" })).replace(/ class="[^"]*"/, "").replace(' aria-hidden="true"', "");
  fs.writeFileSync(`${out}/${name}.svg`, `<!-- Generated from lucide-react by scripts/ui-icons.mjs; do not edit. -->\n${svg}\n`);
  console.log(name, svg.length);
}

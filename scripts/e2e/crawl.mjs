// Visits every page, signed out and signed in, at desktop and phone width, one page at a
// time. Reports errors, failed requests, broken images, overflow and clipped text, and
// saves a screenshot of each page.
//
//   npm run e2e:pages [-- <output dir> [<path regex>]]
import { appendFileSync, writeFileSync } from "node:fs";
import { BASE, launch, outDir, pageChecks, scrollThrough, signIn, templateKeys, watchErrors } from "./shared.mjs";

const OUT = outDir("pages");
const ONLY = process.argv[3] ? new RegExp(process.argv[3]) : null;
const EMAIL = process.env.E2E_EMAIL || "admin@example.com";

const browser = await launch();
const host = await browser.newContext();
const hp = await signIn(host, EMAIL);
// The signed-in person's invitations (from the dashboard), so their pages are visited too.
await hp.goto(`${BASE}/dashboard`);
const ids = await hp.$$eval('a[href^="/dashboard/"]', (as) => [...new Set(as.map((a) => a.getAttribute("href")))]);
const published = await hp.$$eval("li", (cards) => cards.filter((c) => c.textContent.includes("Live")).flatMap((c) => [...c.querySelectorAll('a[href^="/s/"]')].map((a) => a.getAttribute("href"))));
await hp.close();

const pub = [
  "/", "/templates", "/templates?type=wedding", "/templates?type=birthday", "/templates?type=corporate", "/templates?q=zzz",
  ...templateKeys().map((k) => `/templates/${k}`),
  ...templateKeys().slice(0, 3).map((k) => `/templates/${k}/customize`),
  "/login", "/privacy", "/terms", "/icons", "/this-page-does-not-exist",
  ...published,
];
const priv = ["/dashboard", ...ids.slice(0, 2), "/admin", "/admin/hosts", "/admin/invites", "/admin/templates", "/admin/templates/editor", "/admin/log"];

let problems = 0;
async function visit(ctx, path, viewport) {
  if (ONLY && !ONLY.test(path)) return;
  const p = await ctx.newPage();
  await p.setViewportSize(viewport);
  const issues = watchErrors(p);
  let status = 0;
  try {
    status = (await p.goto(BASE + path, { waitUntil: "networkidle", timeout: 45000 }))?.status() ?? 0;
  } catch (e) {
    issues.push("NAV " + e.message.slice(0, 120));
  }
  await p.waitForTimeout(800);
  await scrollThrough(p);
  issues.push(...(await pageChecks(p)));
  const name = (path.replace(/[^a-z0-9]+/gi, "_").replace(/^_|_$/g, "") || "home") + "-" + viewport.width;
  await p.screenshot({ path: `${OUT}/${name}.png`, fullPage: true }).catch(() => {});
  await p.close();
  // The made-up address is meant to answer 404; only report other problems there.
  const expected404 = path === "/this-page-does-not-exist";
  const unique = [...new Set(issues)].filter((x) => !(expected404 && /404/.test(x)));
  const bad = (status >= 400 && !expected404) || unique.length;
  if (bad) problems++;
  const line = bad ? [`${status} ${viewport.width} ${path}`, ...unique.map((x) => "   " + x)].join("\n") : `OK ${viewport.width} ${path}`;
  console.log(line);
  appendFileSync(`${OUT}/progress.txt`, line + "\n");
}

writeFileSync(`${OUT}/progress.txt`, "");
const anon = await browser.newContext();
for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  for (const path of pub) await visit(anon, path, viewport);
  for (const path of priv) await visit(host, path, viewport);
}
await browser.close();
console.log(`\n${problems ? `${problems} page(s) with problems` : "No problems found"}. Screenshots in ${OUT}`);
process.exit(problems ? 1 : 0);

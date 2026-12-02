// Shared pieces of the end-to-end crawls: one headless browser, the test sign-in, and the
// page checks. Run them against `npm run preview` (a production
// build), not the dev server: dev mode compiles each page on first visit and uses far more
// memory.
import { chromium } from "playwright";
import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const BASE = (process.env.BASE || "http://localhost:3000").replace(/\/$/, "");

export function outDir(name) {
  const dir = process.argv[2] || path.join(root, "test-results", name);
  mkdirSync(dir, { recursive: true });
  return dir;
}

export function launch() {
  return chromium.launch();
}

// Template keys, read from the catalogue so new templates are crawled automatically.
export function templateKeys() {
  const src = readFileSync(path.join(root, "src", "lib", "templates.ts"), "utf8");
  return [...src.matchAll(/^    key: "([a-z0-9-]+)"/gm)].map((m) => m[1]);
}

// Signs in through the test sign-in (the server must run with E2E_LOGIN=on), as an admin
// unless `admin: false`, so every page can be visited.
export async function signIn(ctx, email, { admin = true } = {}) {
  const p = await ctx.newPage();
  const res = await p.goto(`${BASE}/api/test-login?email=${encodeURIComponent(email)}${admin ? "&admin=1" : ""}&next=/dashboard`);
  if (!res || res.status() >= 400) throw new Error(`Test sign-in failed (${res?.status()}). Start the server with E2E_LOGIN=on.`);
  return p;
}

// Checks run inside the page: sideways overflow, broken images, clipped text, small tap targets.
export function pageChecks(p) {
  return p
    .evaluate(() => {
      const out = [];
      const w = document.documentElement.clientWidth;
      if (document.documentElement.scrollWidth > w + 1) {
        const wide = [...document.querySelectorAll("body *")]
          .filter((el) => {
            const r = el.getBoundingClientRect();
            return r.right > w + 1 && r.width > 0 && getComputedStyle(el).position !== "fixed";
          })
          .slice(0, 4)
          .map((el) => `${el.tagName.toLowerCase()}.${String(el.className).split(" ")[0].slice(0, 40)}(${Math.round(el.getBoundingClientRect().right)})`);
        out.push(`OVERFLOW-X ${document.documentElement.scrollWidth}>${w}: ${wide.join(", ")}`);
      }
      for (const img of document.querySelectorAll("img")) if (img.complete && img.naturalWidth === 0 && img.src) out.push("BROKEN-IMG " + img.src.slice(0, 100));
      for (const el of document.querySelectorAll("h1,h2,h3,button,a,label,p")) {
        const s = getComputedStyle(el);
        // (Text 1 px wide or tall is hidden for screen readers on purpose, not clipped.)
        if (el.scrollWidth > el.clientWidth + 2 && s.overflow === "hidden" && s.textOverflow !== "ellipsis" && el.clientWidth > 1 && el.clientHeight > 1) {
          out.push(`CLIPPED <${el.tagName.toLowerCase()}> "${el.textContent.trim().slice(0, 40)}"`);
        }
      }
      // Phone tap targets below WCAG 2.2's 24 px minimum (2.5.8). Links inside a sentence
      // are exempt there, so only stand-alone links and buttons count.
      if (w < 500) {
        const inSentence = (el) => el.tagName === "A" && el.parentElement && /^(P|LI|SPAN|DD|TD)$/.test(el.parentElement.tagName) && el.parentElement.textContent.trim().length > el.textContent.trim().length + 15;
        const small = [...document.querySelectorAll("button, a[href]")].filter((el) => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.height > 0 && (r.height < 24 || r.width < 24) && el.offsetParent && getComputedStyle(el).visibility !== "hidden" && !inSentence(el);
        });
        if (small.length) out.push(`SMALL-TAP ${small.length}: ${small.slice(0, 3).map((el) => el.textContent.trim().slice(0, 20) || el.getAttribute("aria-label")).join(" | ")}`);
      }
      // Boxes (cards, badges, pills, buttons, panels) that touch the inside edge of the box
      // around them on one side while clear of it on the opposite side, or that it cuts off.
      const clear = (c) => c === "rgba(0, 0, 0, 0)" || c === "transparent";
      const px = (v) => parseFloat(v) || 0;
      const isBox = (s) => px(s.borderTopWidth) > 0 || px(s.borderLeftWidth) > 0 || s.boxShadow !== "none" || !clear(s.backgroundColor);
      const name = (el) => `${el.tagName.toLowerCase()}.${String(el.className).split(" ")[0].replace(/^[\w-]*?__/, "").slice(0, 28)} "${(el.textContent || el.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 28)}"`;
      const frameOf = (el) => {
        for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
          const s = getComputedStyle(a);
          // A frame visibly surrounds its content: a border all round, a filled rounded
          // panel, or a rounded clipping window. A list with one divider line is not one.
          const ringed = ["Top", "Right", "Bottom", "Left"].every((k) => px(s[`border${k}Width`]) > 0);
          const rounded = px(s.borderTopLeftRadius) > 0;
          const framed = ringed || (rounded && !clear(s.backgroundColor)) || (rounded && (s.overflow === "hidden" || s.overflow === "clip"));
          if (framed && a.getBoundingClientRect().width > 0) return [a, s];
        }
        return [];
      };
      const edges = new Set();
      for (const el of document.querySelectorAll("body *")) {
        const s = getComputedStyle(el);
        if (!el.offsetParent && s.position !== "fixed") continue;
        if (s.visibility === "hidden" || s.position === "fixed" || s.position === "sticky" || !isBox(s)) continue;
        const r = el.getBoundingClientRect();
        if (r.width < 12 || r.height < 12) continue;
        const [frame, fs] = frameOf(el);
        if (!frame) continue;
        // Cells tiling a grid frame (stat tiles split by hairlines) meet its edges on purpose.
        if (el.parentElement === frame && (fs.display === "grid" || fs.display === "flex") && frame.children.length > 1) continue;
        // A frame that scrolls sideways (a wide table on a phone) shows its content cut at the edge on purpose.
        if ((fs.overflowX === "auto" || fs.overflowX === "scroll") && frame.scrollWidth > frame.clientWidth) continue;
        const f = frame.getBoundingClientRect();
        const inner = { top: f.top + px(fs.borderTopWidth), bottom: f.bottom - px(fs.borderBottomWidth), left: f.left + px(fs.borderLeftWidth), right: f.right - px(fs.borderRightWidth) };
        // Something as big as its frame is a background or a fill, not a box inside it.
        if (r.width >= inner.right - inner.left - 1 && r.height >= inner.bottom - inner.top - 1) continue;
        const gap = { top: r.top - inner.top, bottom: inner.bottom - r.bottom, left: r.left - inner.left, right: inner.right - r.right };
        // data-clips marks a window that cuts its content off on purpose (a phone preview).
        const clips = (fs.overflow === "hidden" || fs.overflow === "clip") && !frame.closest("[data-clips]");
        const across = { top: ["left", "right"], bottom: ["left", "right"], left: ["top", "bottom"], right: ["top", "bottom"] };
        for (const [side, other] of [["top", "bottom"], ["bottom", "top"], ["left", "right"], ["right", "left"]]) {
          // Edge to edge on that axis (a full-width bar or image) is deliberate.
          if (Math.abs(gap[side]) < 1 && Math.abs(gap[other]) < 1) continue;
          // A panel docked to that edge (flush with it and with both edges across it, like an
          // image at the foot of a card) is deliberate too. A box floating free is not.
          if (across[side].every((k) => Math.abs(gap[k]) < 1.5)) continue;
          if (clips && gap[side] < -1 && gap[side] > -(side === "top" || side === "bottom" ? r.height : r.width)) edges.add(`cut off at the ${side}: ${name(el)} in ${name(frame).split(" ")[0]}`);
          else if (gap[side] > -0.5 && gap[side] < 3 && gap[other] > 12) edges.add(`touches the ${side}: ${name(el)} in ${name(frame).split(" ")[0]}`);
        }
      }
      if (edges.size) out.push(`EDGE ${edges.size}: ${[...edges].slice(0, 12).join(" | ")}`);
      // Words and controls jammed against the screen's left or right edge.
      const vw = document.documentElement.clientWidth;
      const jammed = new Set();
      for (const el of document.querySelectorAll("a, button, h1, h2, h3, p, label, span, li")) {
        const st = getComputedStyle(el);
        if (!el.offsetParent || st.position === "fixed" || st.visibility === "hidden") continue;
        // Cells of a full-width fixed bar (the phone tab bar) span the screen on purpose.
        let bar = el.parentElement;
        while (bar && getComputedStyle(bar).position !== "fixed") bar = bar.parentElement;
        if (bar) continue;
        const r = el.getBoundingClientRect();
        if (r.width < 8 || r.width > vw * 0.9 || r.top > document.body.scrollHeight) continue;
        if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
        if ((r.left >= 0 && r.left < 4) || (r.right <= vw && r.right > vw - 4)) jammed.add(name(el));
      }
      if (jammed.size) out.push(`SCREEN-EDGE ${jammed.size}: ${[...jammed].slice(0, 6).join(" | ")}`);
      return out;
    })
    .catch((e) => ["EVAL " + e.message.slice(0, 80)]);
}

// Scrolls through the page so lazy content and scroll animations run.
export function scrollThrough(p, step = 700) {
  return p.evaluate(async (step) => {
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
    window.scrollTo(0, 0);
  }, step);
}

export function watchErrors(p) {
  const issues = [];
  p.on("pageerror", (e) => issues.push("PAGEERROR " + e.message.slice(0, 200)));
  p.on("console", (m) => {
    if (m.type() === "error") issues.push("ERROR " + m.text().replace(/\s+/g, " ").slice(0, 220));
  });
  p.on("response", (r) => {
    if (r.status() >= 400 && !/favicon/.test(r.url())) issues.push(`HTTP ${r.status()} ${r.url().replace(BASE, "")}`);
  });
  return issues;
}

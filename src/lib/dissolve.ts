// A field's text dissolves into fine particles when it is sent: the words are drawn onto a
// canvas laid exactly over the field, broken into specks, and the specks sweep away from left to
// right, rising and turning gold as they fade. The field's own text is hidden meanwhile; the
// caller clears the value once the send succeeds and then calls `restore()` (or calls it after a
// failure, so the words come back).

type Options = { tint?: string; sweepMs?: number };

export function dissolveField(el: HTMLInputElement | HTMLTextAreaElement, { tint = "#d4a63a", sweepMs = 1100 }: Options = {}) {
  const hide = el.style.color;
  const restore = () => { el.style.color = hide; };
  const text = el.value.trim();
  if (!text || typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return { done: Promise.resolve(), restore };
  }

  const cs = getComputedStyle(el);
  const ink = cs.color; // read now: the live style turns transparent once the field is hidden
  const r = el.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  // Room around the field, so the specks can rise and drift beyond its edges.
  const M = 70;
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil((r.width + 2 * M) * dpr);
  canvas.height = Math.ceil((r.height + 2 * M) * dpr);
  Object.assign(canvas.style, {
    position: "fixed", left: `${r.left - M}px`, top: `${r.top - M}px`, width: `${r.width + 2 * M}px`, height: `${r.height + 2 * M}px`,
    pointerEvents: "none", zIndex: "60", overflow: "visible",
  } as CSSStyleDeclaration);
  const ctx = canvas.getContext("2d");
  if (!ctx) return { done: Promise.resolve(), restore };
  ctx.scale(dpr, dpr);
  ctx.translate(M, M);
  // A field inside a scaled-down container (CSS zoom) is laid out at its own size and drawn scaled.
  const z = el.offsetWidth ? r.width / el.offsetWidth : 1;
  ctx.scale(z, z);

  // Lay the words out as the field shows them: same font, padding and line height, wrapped to its width.
  const padL = parseFloat(cs.paddingLeft), padT = parseFloat(cs.paddingTop), padR = parseFloat(cs.paddingRight);
  const fontSize = parseFloat(cs.fontSize);
  const lineH = cs.lineHeight === "normal" ? fontSize * 1.25 : parseFloat(cs.lineHeight);
  ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  ctx.fillStyle = ink;
  ctx.textBaseline = "top";
  const W = el.offsetWidth || r.width, H = el.offsetHeight || r.height;
  const maxW = W - padL - padR;
  const single = el instanceof HTMLInputElement;
  let y = single ? (H - lineH) / 2 : padT;
  for (const para of el.value.split("\n")) {
    let line = "";
    for (const word of para.split(/(\s+)/)) {
      const next = line + word;
      if (!single && ctx.measureText(next).width > maxW && line.trim()) {
        ctx.fillText(line.trimEnd(), padL, y + (lineH - fontSize) / 2);
        y += lineH;
        line = word.trimStart();
      } else line = next;
    }
    ctx.fillText(line, padL - (single ? el.scrollLeft : 0), y + (lineH - fontSize) / 2);
    y += lineH;
    if (y > H) break;
  }

  ctx.setTransform(dpr, 0, 0, dpr, M * dpr, M * dpr);
  // Keep the drawn words: the part the sweep has not reached yet stays as crisp text.
  const words = document.createElement("canvas");
  words.width = canvas.width;
  words.height = canvas.height;
  words.getContext("2d")?.drawImage(canvas, 0, 0);
  // Sample the drawn words into specks.
  const img = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const step = Math.max(2, Math.round(2 * dpr));
  type Speck = { x: number; y: number; vx: number; vy: number; delay: number; life: number };
  const specks: Speck[] = [];
  for (let py = 0; py < canvas.height; py += step) {
    for (let px = 0; px < canvas.width; px += step) {
      if (img[(py * canvas.width + px) * 4 + 3] > 120) {
        const x = px / dpr - M, yy = py / dpr - M;
        specks.push({ x, y: yy, vx: .2 + Math.random() * .9, vy: -(.3 + Math.random() * 1.1), delay: (x / r.width) * sweepMs * .55, life: 420 + Math.random() * 380 });
      }
    }
  }
  if (!specks.length) return { done: Promise.resolve(), restore };

  el.style.color = "transparent";
  document.body.appendChild(canvas);
  const base = ink;
  const done = new Promise<void>((resolve) => {
    const t0 = performance.now();
    const frame = (now: number) => {
      const t = now - t0;
      ctx.clearRect(-M, -M, r.width + 2 * M, r.height + 2 * M);
      // The words to the right of the sweep line are still whole.
      const line = Math.min(r.width, (t / (sweepMs * .55)) * r.width);
      if (line < r.width) {
        const sx = Math.floor((M + line) * dpr);
        ctx.globalAlpha = 1;
        ctx.drawImage(words, sx, 0, canvas.width - sx, canvas.height, line, -M, (canvas.width - sx) / dpr, canvas.height / dpr);
      }
      let alive = line < r.width ? 1 : 0;
      for (const s of specks) {
        const age = t - s.delay;
        if (age < 0) continue;
        const k = age / s.life;
        if (k >= 1) continue;
        alive++;
        const f = age / 16;
        ctx.globalAlpha = 1 - k;
        ctx.fillStyle = k < .15 ? base : tint;
        ctx.fillRect(s.x + s.vx * f + Math.sin((s.y + f) / 6) * 1.5, s.y + s.vy * f, 1.6, 1.6);
      }
      if (alive) requestAnimationFrame(frame);
      else {
        canvas.remove();
        resolve();
      }
    };
    requestAnimationFrame(frame);
  });
  return { done, restore };
}

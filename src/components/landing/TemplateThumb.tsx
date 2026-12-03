import { FONT_PAIRS, PRESETS } from "@/lib/themes";
import { language } from "@/lib/languages";
import { SCENES } from "@/lib/scenes";
import { PHOTOS } from "@/lib/photos";
import { WASHES } from "@/components/invite/Watercolor";
import { upcomingSampleDate, type Template } from "@/lib/templates";
import curtainStyles from "@/components/invite/curtain.module.css";
import { artworkSrc, artworkSrcSet } from "@/lib/mandapam-artwork";

// A small card showing a template's colours, script and crest. The real, fully live
// version opens from the template page.
// `sizes`: how wide the card is shown, so the browser fetches a painting of about that size.
// `priority`: a card in the first row, fetched straight away and ahead of other images.
export function TemplateThumb({ t, sizes = "(max-width: 700px) 50vw, 300px", priority = false }: { t: Template; sizes?: string; priority?: boolean }) {
  const c = PRESETS[t.preset].colors;
  const lang = language(t.language);
  const display = (t.fonts === "schola-geist" || t.fonts === "geist") ? FONT_PAIRS[t.fonts].display : lang.script ? `'${lang.script.family}', 'Bodoni Moda', serif` : "'Bodoni Moda', Didot, serif";
  const s = t.sample;
  const names = s.name2 ? `${s.name1}\n&\n${s.name2}` : s.subline ? `${s.name1}\n${s.subline}` : s.name1;
  if (t.opening === "mandapam") {
    const artwork = t.openingArt ?? "temple";
    const src = artworkSrc({ openingArt: artwork, openingArtUrl: t.artworkUrl });
    const title = s.name2 ? `${s.name1} & ${s.name2}` : artwork === "cradle" ? s.name1 : [s.name1, s.subline].filter(Boolean).join(" ");
    return (
      <div aria-hidden="true" className={curtainStyles.mandapamThumb} data-artwork={artwork}>
        <img src={src} srcSet={artworkSrcSet(src)} sizes={sizes} alt="" loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} decoding="async" />
        <span style={{ fontFamily: display, fontSize: "clamp(1.1rem, 10cqi, 2rem)" }}>{title}</span>
      </div>
    );
  }
  if (t.opening === "curtain") {
    return (
      <div aria-hidden="true" className={curtainStyles.thumbnail} style={{ width: "100%", height: "100%" }}>
        <div className={curtainStyles.thumbnailPaper}>
          <p style={{ fontFamily: display, fontSize: "clamp(1.1rem, 10cqi, 2rem)", lineHeight: 1 }}>{s.name1} &amp; {s.name2}</p>
          <span className={curtainStyles.thumbnailSeal} />
        </div>
      </div>
    );
  }
  return (
    <div
      aria-hidden="true"
      dir={lang.dir}
      className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden text-center"
      style={{ background: t.watercolor && t.watercolor !== "none" ? `radial-gradient(60% 40% at 15% 8%, ${WASHES[t.watercolor].pools[0]}99, transparent 70%), radial-gradient(60% 40% at 90% 95%, ${WASHES[t.watercolor].pools[2]}88, transparent 70%), ${WASHES[t.watercolor].base}` : t.photo && t.photo !== "none" ? `linear-gradient(${PHOTOS[t.photo].tint}, ${PHOTOS[t.photo].tint}), url(${PHOTOS[t.photo].file}) center/cover` : t.scene && t.scene !== "none" ? SCENES[t.scene].sky : c.bg, color: c.ink, border: "1px solid rgba(31,26,23,.14)", padding: "clamp(8px, 5cqi, 20px)" }}
    >
      <div className="pointer-events-none absolute" style={{ inset: "5%", border: `1px solid ${c.accent}66`, borderRadius: "50% 50% 3px 3px / 30% 30% 3px 3px" }} />
      {t.crest && (
        <p className="relative" style={{ fontFamily: display, color: c.accent, fontSize: "clamp(.7rem, 5cqi, .95rem)", marginBottom: "4%" }}>
          {t.crest}
        </p>
      )}
      <p className="relative whitespace-pre-line" style={{ fontFamily: display, fontSize: names.length > 36 ? "clamp(.9rem, 6.5cqi, 1.4rem)" : names.length > 22 ? "clamp(1rem, 8cqi, 1.75rem)" : "clamp(1.1rem, 10.75cqi, 2.05rem)", lineHeight: 1 }}>
        {names}
      </p>
      <span style={{ width: "24%", height: 1, background: c.accent, margin: "5% 0" }} />
      <p dir="ltr" className="relative tracking-[0.12em]" style={{ color: c.inkDim, fontSize: "clamp(.7rem, 4.6cqi, .8rem)", fontFamily: "'Jost', sans-serif" }}>
        {upcomingSampleDate(s.date).split("-").reverse().join("·")}
      </p>
    </div>
  );
}

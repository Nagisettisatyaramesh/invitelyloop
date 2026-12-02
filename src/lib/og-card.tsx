import { ImageResponse } from "next/og";
import { MANDAPAM_ARTWORK } from "@/lib/mandapam-artwork";
import { CLASSIC_INKS, displayTitle } from "@/lib/themes";
import { longDate } from "@/lib/format";
import type { InviteConfig } from "@/lib/types";

// The picture WhatsApp (and other apps) show with a shared invitation: the design's own
// painting beside the couple's names, the date, and the guest it was sent to. Drawn the same
// for a design's page (templates/[key]/og) and a published invitation (s/[slug]/og), so the
// studio's "How the link looks in WhatsApp" is what guests really get.
//
// 720x378 (the 1200x630 card at 60%): WhatsApp drops a preview image over about 300 KB, and
// a painting saved as PNG at full size is 470-600 KB. At this size the busiest painting is
// about 240 KB, and drawing it takes half the time.
export const OG_CARD = { width: 720, height: 378 };
const SCALE = OG_CARD.width / 1200;
const px = (n: number) => Math.round(n * SCALE);

export async function ogCard(config: InviteConfig, { origin, fallbackTitle, guest }: { origin: string; fallbackTitle: string; guest?: string }) {
  // The painting's link-preview copy (scripts/og-artwork.mjs); uploaded artwork uses the design's own.
  const painting = (MANDAPAM_ARTWORK[config.theme.openingArt ?? "temple"] ?? MANDAPAM_ARTWORK.temple).split("/").pop()!.replace(/\.webp$/, ".jpg");
  const [art, regular, italic] = await Promise.all([
    fetch(new URL(`/og/${painting}`, origin)).then((r) => r.arrayBuffer()),
    fetch(new URL("/fonts/schola-regular.woff", origin)).then((r) => r.arrayBuffer()),
    fetch(new URL("/fonts/schola-italic.woff", origin)).then((r) => r.arrayBuffer()),
  ]);
  const ink = config.theme.ink ? CLASSIC_INKS[config.theme.ink]?.ink : undefined;
  const accent = ink ?? "#7a2430";
  const title = displayTitle(config) || fallbackTitle;
  const date = config.event.dateTime ? longDate(config.event.dateTime, config.event.timezone) : "";
  const forGuest = (guest ?? "").replace(/[\u0000-\u001f]/g, "").trim().slice(0, 60);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#fbf5ea", fontFamily: "Schola" }}>
        <img src={`data:image/jpeg;base64,${Buffer.from(art).toString("base64")}`} width={px(420)} height={px(630)} alt="" />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", padding: `0 ${px(56)}px`, textAlign: "center", color: "#2c1d16" }}>
          <div style={{ fontSize: px(22), letterSpacing: px(6), textTransform: "uppercase", color: accent }}>You’re invited</div>
          <div style={{ width: px(64), height: px(2), background: "#c9a227", margin: `${px(26)}px 0` }} />
          <div style={{ fontSize: px(title.length > 26 ? 58 : 72), lineHeight: 1.08, color: accent }}>{title}</div>
          {date && <div style={{ marginTop: px(26), fontSize: px(30) }}>{date}</div>}
          {config.venue.name && <div style={{ marginTop: px(8), fontSize: px(24), color: "#6b5a4e" }}>{config.venue.name}</div>}
          {/* One text node per box: the image renderer does not mix text pieces without flex. */}
          {forGuest && <div style={{ marginTop: px(34), fontSize: px(28), fontStyle: "italic", color: "#6b5a4e" }}>{`For ${forGuest}`}</div>}
        </div>
      </div>
    ),
    {
      ...OG_CARD,
      fonts: [{ name: "Schola", data: regular, style: "normal", weight: 400 }, { name: "Schola", data: italic, style: "italic", weight: 400 }],
    },
  );
}

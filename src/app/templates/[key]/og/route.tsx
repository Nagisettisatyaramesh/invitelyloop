import { ImageResponse } from "next/og";
import sharp from "sharp";
import { sampleFromTemplate, templateByKey } from "@/lib/templates";
import { decodeDraft, previewFromDraft } from "@/lib/template-draft";
import { MANDAPAM_ARTWORK } from "@/lib/mandapam-artwork";
import { CLASSIC_INKS, displayTitle } from "@/lib/themes";
import { longDate } from "@/lib/format";

// The picture WhatsApp (and other apps) show with a shared invitation: the design's own
// painting beside the couple's names, the date, and the guest it was sent to.
export async function GET(request: Request, { params }: { params: Promise<{ key: string }> }) {
  const template = templateByKey((await params).key);
  if (!template) return new Response("Not found", { status: 404 });
  const url = new URL(request.url);
  const draft = decodeDraft(url.searchParams.get("d") ?? undefined);
  const config = draft ? previewFromDraft(sampleFromTemplate(template), draft) : sampleFromTemplate(template);
  const guest = (url.searchParams.get("g") ?? "").replace(/[\u0000-\u001f]/g, "").trim().slice(0, 60);
  // The painting's link-preview copy (scripts/og-artwork.mjs); uploaded artwork uses the design's own.
  const painting = (MANDAPAM_ARTWORK[config.theme.openingArt ?? "temple"] ?? MANDAPAM_ARTWORK.temple).split("/").pop()!.replace(/\.webp$/, ".jpg");
  const [art, regular, italic] = await Promise.all([
    fetch(new URL(`/og/${painting}`, url.origin)).then((r) => r.arrayBuffer()),
    fetch(new URL("/fonts/schola-regular.woff", url.origin)).then((r) => r.arrayBuffer()),
    fetch(new URL("/fonts/schola-italic.woff", url.origin)).then((r) => r.arrayBuffer()),
  ]);
  const ink = config.theme.ink ? CLASSIC_INKS[config.theme.ink]?.ink : undefined;
  const accent = ink ?? "#7a2430";
  const title = displayTitle(config) || template.name;
  const date = config.event.dateTime ? longDate(config.event.dateTime, config.event.timezone) : "";
  const png = new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#fbf5ea", fontFamily: "Schola" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`data:image/jpeg;base64,${Buffer.from(art).toString("base64")}`} width={420} height={630} alt="" />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", padding: "0 56px", textAlign: "center", color: "#2c1d16" }}>
          <div style={{ fontSize: 22, letterSpacing: 6, textTransform: "uppercase", color: accent }}>You’re invited</div>
          <div style={{ width: 64, height: 2, background: "#c9a227", margin: "26px 0" }} />
          <div style={{ fontSize: title.length > 26 ? 58 : 72, lineHeight: 1.08, color: accent }}>{title}</div>
          {date && <div style={{ marginTop: 26, fontSize: 30 }}>{date}</div>}
          {config.venue.name && <div style={{ marginTop: 8, fontSize: 24, color: "#6b5a4e" }}>{config.venue.name}</div>}
          {/* One text node per box: the image renderer does not mix text pieces without flex. */}
          {guest && <div style={{ marginTop: 34, fontSize: 28, fontStyle: "italic", color: "#6b5a4e" }}>{`For ${guest}`}</div>}
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [{ name: "Schola", data: regular, style: "normal", weight: 400 }, { name: "Schola", data: italic, style: "italic", weight: 400 }],
    },
  );
  // WhatsApp skips preview images over about 300 kB: a JPEG keeps the painting well under that.
  const jpeg = await sharp(Buffer.from(await png.arrayBuffer())).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(jpeg), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=86400, s-maxage=31536000, immutable" },
  });
}

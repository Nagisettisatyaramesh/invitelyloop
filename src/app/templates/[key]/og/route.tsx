import { sampleFromTemplate, templateByKey } from "@/lib/templates";
import { decodeDraft, previewFromDraft } from "@/lib/template-draft";
import { ogCard } from "@/lib/og-card";

// A design's link-preview card (src/lib/og-card.tsx), with the edits carried in ?d= and the
// guest's name in ?g=. The studio shows it as "How the link looks in WhatsApp".
export async function GET(request: Request, { params }: { params: Promise<{ key: string }> }) {
  const template = templateByKey((await params).key);
  if (!template) return new Response("Not found", { status: 404 });
  const url = new URL(request.url);
  const draft = decodeDraft(url.searchParams.get("d") ?? undefined);
  const config = draft ? previewFromDraft(sampleFromTemplate(template), draft) : sampleFromTemplate(template);
  const png = await ogCard(config, { origin: url.origin, fallbackTitle: template.name, guest: url.searchParams.get("g") ?? "" });
  return new Response(png.body, {
    headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=86400, s-maxage=31536000, immutable" },
  });
}

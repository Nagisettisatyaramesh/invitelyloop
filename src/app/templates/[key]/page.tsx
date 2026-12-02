import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TEMPLATES, sampleFromTemplate, templateByKey } from "@/lib/templates";
import { Invitation } from "@/components/invite/Invitation";
import { TemplatePreview } from "@/components/landing/TemplatePreview";
import { decodeDraft, previewFromDraft } from "@/lib/template-draft";
import { displayTitle } from "@/lib/themes";
import { catalogFilters, catalogQuery, PUBLIC_TEMPLATES, matchingTemplates, type CatalogParams } from "../catalog";
import { BRAND } from "@/lib/brand";

// `d`: a visitor's own edits from the studio, shared as a preview link (see encodeDraft).
// `g` and `c`: the guest the link was made for, and the ceremonies they are invited to.
type Params = { params: Promise<{ key: string }>; searchParams: Promise<CatalogParams & { d?: string; g?: string; c?: string }> };

function guestFromLink(name?: string, ceremonies?: string) {
  const clean = typeof name === "string" ? name.replace(/[\u0000-\u001f]/g, "").trim().slice(0, 100) : "";
  const events = typeof ceremonies === "string" ? ceremonies.split(",").filter(key => /^[\w-]{1,40}$/.test(key)).slice(0, 12) : [];
  return clean || events.length ? { name: clean, token: "", events: events.length ? events : undefined } : null;
}

// Prebuild the illustrated collection.
export const revalidate = 60;

export function generateStaticParams() {
  return TEMPLATES.map(t => ({ key: t.key }));
}

export async function generateMetadata({ params, searchParams }: Params): Promise<Metadata> {
  const template = templateByKey((await params).key);
  const draft = decodeDraft((await searchParams).d);
  if (template && draft) {
    // A shared invitation reads as the family's own, in WhatsApp's link preview too.
    const title = displayTitle(previewFromDraft(sampleFromTemplate(template), draft)) || template.name;
    const { d, g } = await searchParams;
    // The link preview: the painting with the names, the date and the guest's name.
    const image = { url: `/templates/${template.key}/og?d=${d}${g ? `&g=${encodeURIComponent(g.slice(0, 60))}` : ""}`, width: 1200, height: 630, alt: `${title} invitation` };
    const description = "Open the invitation for the ceremonies, directions and music.";
    return {
      title: { absolute: `${title} · You're invited` }, description, robots: { index: false },
      openGraph: { title: `${title} · You're invited`, description, type: "website", siteName: BRAND, images: [image] },
      twitter: { card: "summary_large_image", title: `${title} · You're invited`, description, images: [image] },
    };
  }
  return { title: template ? `${template.name} · Invitation template` : "Invitation template", description: template?.blurb ?? `An illustrated invitation design from ${BRAND}.` };
}

export default async function TemplatePage({ params, searchParams }: Params) {
  const template = templateByKey((await params).key);
  if (!template) notFound();
  const queryParams = await searchParams;
  const draft = decodeDraft(queryParams.d);
  const config = draft ? previewFromDraft(sampleFromTemplate(template), draft) : sampleFromTemplate(template);
  const guest = draft ? guestFromLink(queryParams.g, queryParams.c) : null;
  const invitation = <Invitation config={config} slug={`template-${template.key}`} guest={guest} preview />;
  // Inside the phone frame: no desktop scrollbar, as on a real phone.
  if (queryParams.embed === "1") return <>{invitation}<style>{"html{scrollbar-width:none}html::-webkit-scrollbar{display:none}"}</style></>;

  const filters = catalogFilters(queryParams);
  const query = catalogQuery(filters);
  const catalog = PUBLIC_TEMPLATES;
  const filtered = matchingTemplates(filters, catalog);
  const collection = filtered.some(item => item.key === template.key) ? filtered : catalog;
  const index = collection.findIndex(item => item.key === template.key);
  const previous = collection[index - 1];
  const next = index >= 0 ? collection[index + 1] : undefined;

  return (
    <TemplatePreview
      key={template.key}
      config={config}
      template={{ key: template.key, name: template.name }}
      galleryHref={`/templates${query}`}
      previous={previous && { href: `/templates/${previous.key}${query}`, name: previous.name }}
      next={next && { href: `/templates/${next.key}${query}`, name: next.name }}
    />
  );
}

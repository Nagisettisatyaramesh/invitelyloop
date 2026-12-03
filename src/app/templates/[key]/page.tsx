import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { sampleFromTemplate } from "@/lib/templates";
import { Invitation } from "@/components/invite/Invitation";
import { PreviewWatermark } from "@/components/invite/PreviewWatermark";
import { FirstScreenImages } from "@/lib/first-screen";
import { TemplatePreview } from "@/components/landing/TemplatePreview";
import { decodeDraft, previewFromDraft } from "@/lib/template-draft";
import { displayTitle } from "@/lib/themes";
import { catalogFilters, catalogQuery, matchingTemplates, type CatalogParams } from "../catalog";
import { BRAND } from "@/lib/brand";
import { OG_CARD } from "@/lib/og-card";
import { guestFromLink } from "@/lib/guest-link";
import { catalogTemplate, publicTemplates } from "@/server/catalog";

// `d`: a visitor's own edits from the studio, shared as a preview link (see encodeDraft).
// `g` and `c`: the guest the link was made for, and the ceremonies they are invited to.
type Params = { params: Promise<{ key: string }>; searchParams: Promise<CatalogParams & { d?: string; g?: string; c?: string }> };


// Rendered per request: a design's page reflects the admin's changes at once (the live site
// keeps no page cache that admin actions would have to clear).
export const dynamic = "force-dynamic";
// A design still being made (an admin's draft) is not shown here; admins preview it in the
// template admin.

export async function generateMetadata({ params, searchParams }: Params): Promise<Metadata> {
  const template = await catalogTemplate((await params).key);
  const draft = decodeDraft((await searchParams).d);
  if (template && draft) {
    // A shared invitation reads as the family's own, in WhatsApp's link preview too.
    const title = displayTitle(previewFromDraft(sampleFromTemplate(template), draft)) || template.name;
    const { d, g } = await searchParams;
    // The link preview: the painting with the names, the date and the guest's name.
    // A draft preview (not published): its link preview says so, so it is not mistaken for the
    // real invitation the hosts publish.
    const image = { url: `/templates/${template.key}/og?d=${d}${g ? `&g=${encodeURIComponent(g.slice(0, 60))}` : ""}`, ...OG_CARD, alt: `${title} invitation preview` };
    const description = "Draft preview, not published yet.";
    return {
      title: { absolute: `Preview · ${title}` }, description, robots: { index: false },
      openGraph: { title: `Preview · ${title}`, description, type: "website", siteName: BRAND, images: [image] },
      twitter: { card: "summary_large_image", title: `Preview · ${title}`, description, images: [image] },
    };
  }
  return { title: template ? `${template.name} · Invitation template` : "Invitation template", description: template?.blurb ?? `An illustrated invitation design from ${BRAND}.` };
}

export default async function TemplatePage({ params, searchParams }: Params) {
  const template = await catalogTemplate((await params).key);
  if (!template) notFound();
  const queryParams = await searchParams;
  const draft = decodeDraft(queryParams.d);
  const config = draft ? previewFromDraft(sampleFromTemplate(template), draft) : sampleFromTemplate(template);
  const guest = draft ? guestFromLink(queryParams.g, queryParams.c) : null;
  // A link carrying someone's unpublished edits is marked as a preview over the whole page.
  const invitation = <><FirstScreenImages config={config} /><Invitation config={config} slug={`template-${template.key}`} guest={guest} preview />{draft && <PreviewWatermark />}</>;
  // Inside the phone frame: no desktop scrollbar, as on a real phone.
  if (queryParams.embed === "1") return <>{invitation}<style>{"html{scrollbar-width:none}html::-webkit-scrollbar{display:none}"}</style></>;

  const filters = catalogFilters(queryParams);
  const query = catalogQuery(filters);
  const catalog = await publicTemplates();
  const filtered = matchingTemplates(filters, catalog);
  const collection = filtered.some(item => item.key === template.key) ? filtered : catalog;
  const index = collection.findIndex(item => item.key === template.key);
  const previous = collection[index - 1];
  const next = index >= 0 ? collection[index + 1] : undefined;

  return (
    <>
    <FirstScreenImages config={config} />
    <TemplatePreview
      key={template.key}
      config={config}
      template={{ key: template.key, name: template.name }}
      galleryHref={`/templates${query}`}
      previous={previous && { href: `/templates/${previous.key}${query}`, name: previous.name }}
      next={next && { href: `/templates/${next.key}${query}`, name: next.name }}
    />
    </>
  );
}

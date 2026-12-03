import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { sampleFromTemplate } from "@/lib/templates";
import { TemplateStudio } from "@/components/landing/TemplateStudio";
import { catalogTemplate } from "@/server/catalog";
import { currentUser } from "@/server/session";

// Reads the database (and the visitor's session): rendered per request, never at build.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ key: string }> }): Promise<Metadata> {
  const template = await catalogTemplate((await params).key);
  return {
    title: template ? `Customize ${template.name}` : "Customize",
    description: "Add your names, dates and venues, see the invitation change as you type, and share it on WhatsApp.",
    robots: { index: false },
  };
}

// Anyone can look at a design's sample (and try their names in the gallery's quick preview);
// customizing it needs an account, so visitors sign in first and come straight back here.
export default async function CustomizePage({ params, searchParams }: { params: Promise<{ key: string }>; searchParams: Promise<{ save?: string }> }) {
  const user = await currentUser();
  const { key } = await params;
  if (!user) {
    const back = `/templates/${encodeURIComponent(key)}/customize${(await searchParams).save === "1" ? "?save=1" : ""}`;
    redirect(`/login?next=${encodeURIComponent(back)}`);
  }
  const template = await catalogTemplate(key, { drafts: user?.isAdmin });
  if (!template) notFound();
  return <TemplateStudio template={template} sample={sampleFromTemplate(template)} signedIn={Boolean(user)} />;
}

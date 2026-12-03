import type { Metadata } from "next";
import { notFound } from "next/navigation";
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

export default async function CustomizePage({ params }: { params: Promise<{ key: string }> }) {
  const user = await currentUser();
  const template = await catalogTemplate((await params).key, { drafts: user?.isAdmin });
  if (!template) notFound();
  return <TemplateStudio template={template} sample={sampleFromTemplate(template)} signedIn={Boolean(user)} />;
}

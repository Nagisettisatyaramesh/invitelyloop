import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { sampleFromTemplate, templateByKey } from "@/lib/templates";
import { currentUser } from "@/lib/backend/server";
import { TemplateStudio } from "@/components/landing/TemplateStudio";

export async function generateMetadata({ params }: { params: Promise<{ key: string }> }): Promise<Metadata> {
  const template = templateByKey((await params).key);
  return { title: template ? `Customize ${template.name}` : "Customize", robots: { index: false } };
}

export default async function CustomizePage({ params }: { params: Promise<{ key: string }> }) {
  const template = templateByKey((await params).key);
  if (!template) notFound();
  return <TemplateStudio template={template} sample={sampleFromTemplate(template)} signedIn={Boolean(await currentUser())} />;
}

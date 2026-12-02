import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { starterFromTemplate } from "@/lib/templates";
import { TemplateStudio } from "@/components/landing/TemplateStudio";
import { catalogTemplate } from "@/server/catalog";
import { manageableInvite } from "@/server/invites";
import { requireUser } from "@/server/session";

// Reads the database (and the visitor's session): rendered per request, never at build.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Edit invitation", robots: { index: false, follow: false } };

// The studio on a saved invitation. Its preview starts from the design's own starting wording,
// as guests will see it, not from the design's sample.
export default async function EditInvite({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser(`/dashboard/${id}`);
  const row = await manageableInvite(user, id);
  if (!row) notFound();
  const template = await catalogTemplate(row.templateKey, { drafts: true });
  if (!template) notFound();
  return (
    <TemplateStudio
      template={template}
      sample={starterFromTemplate(template, "", "")}
      signedIn
      saved={{ id: row.id, draft: row.draft, slug: row.slug, published: row.published && !row.takenDown }}
    />
  );
}

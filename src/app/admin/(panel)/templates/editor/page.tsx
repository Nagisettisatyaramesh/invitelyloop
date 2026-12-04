import type { Metadata } from "next";
import { TEMPLATES } from "@/lib/templates";
import { fullCatalog } from "@/server/catalog";
import { requireAdmin } from "@/server/session";
import { TemplateAdmin, type StoredTemplate } from "./TemplateAdmin";

export const metadata: Metadata = { title: "Design editor" };

export default async function TemplateEditorPage({ searchParams }: { searchParams: Promise<{ key?: string }> }) {
  await requireAdmin("/admin/templates/editor");
  const { key } = await searchParams;
  const stored: StoredTemplate[] = (await fullCatalog()).filter((e) => !e.builtIn).map((e) => {
    const { key: k, ...data } = e.template;
    return { key: k, data, status: e.status, baseKey: e.baseKey };
  });
  return <TemplateAdmin stored={stored} bases={TEMPLATES} initialKey={key} />;
}

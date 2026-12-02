import "server-only";
import { cache } from "react";
import { parseTemplate } from "@/lib/template-schema";
import { TEMPLATES, type Template } from "@/lib/templates";
import { getDb, schema } from "./db";

export type TemplateStatus = "live" | "hidden" | "draft";
export type CatalogEntry = { template: Template; builtIn: boolean; status: TemplateStatus; featured: boolean; baseKey: string | null };

// The built-in designs in their usual order: Telugu designs first, as the gallery always had.
const BUILT_IN = [...TEMPLATES].sort((a, b) => Number(b.tradition === "hindu-telugu") - Number(a.tradition === "hindu-telugu"));

// Every design with the admin's switches applied, in gallery order: featured first, then the
// admin's order, then the built-in order, with admin-made designs after the built-in ones.
// If the database cannot be read (a build without one), the built-in designs as they are.
export const fullCatalog = cache(async (): Promise<CatalogEntry[]> => {
  const rows = await getDb().select().from(schema.templates).catch((error) => {
    console.error("catalog: using built-in designs only:", error?.message ?? error);
    return [];
  });
  const byKey = new Map(rows.map((row) => [row.key, row]));
  const entries: (CatalogEntry & { order: number })[] = BUILT_IN.map((template, i) => {
    const row = byKey.get(template.key);
    return { template, builtIn: true, status: row?.status === "hidden" ? "hidden" : "live", featured: row?.featured ?? false, baseKey: null, order: row?.sortOrder ?? i };
  });
  for (const row of rows) {
    if (TEMPLATES.some((t) => t.key === row.key) || !row.data) continue;
    const template = parseTemplate(row.key, row.data);
    if (template) entries.push({ template, builtIn: false, status: row.status, featured: row.featured, baseKey: row.baseKey, order: row.sortOrder ?? BUILT_IN.length + entries.length });
  }
  return entries
    .sort((a, b) => Number(b.featured) - Number(a.featured) || a.order - b.order)
    .map(({ order: _order, ...entry }) => entry);
});

// What visitors see in the gallery.
export async function publicTemplates(): Promise<Template[]> {
  return (await fullCatalog()).filter((e) => e.status === "live").map((e) => e.template);
}

// One design by key. Hidden designs still open (links already shared keep working); a draft
// opens only for admins (`drafts`).
export async function catalogTemplate(key: string, { drafts = false } = {}): Promise<Template | undefined> {
  const entry = (await fullCatalog()).find((e) => e.template.key === key);
  if (!entry || (entry.status === "draft" && !drafts)) return undefined;
  return entry.template;
}

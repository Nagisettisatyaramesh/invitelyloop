import type { MetadataRoute } from "next";
import { publicTemplates } from "@/server/catalog";

const site = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

// The public pages: home, the gallery, each live design, and the legal pages. Reads the
// catalogue (an admin may hide or add designs), so it is made per request.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const designs = await publicTemplates();
  return [
    { url: `${site}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${site}/templates`, changeFrequency: "weekly", priority: 0.9 },
    ...designs.map((t) => ({ url: `${site}/templates/${t.key}`, changeFrequency: "monthly" as const, priority: 0.7 })),
    { url: `${site}/privacy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${site}/terms`, changeFrequency: "yearly", priority: 0.2 },
  ];
}

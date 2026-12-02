import type { MetadataRoute } from "next";

const site = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

// Search engines index the public pages only. Invitations (/s/...) carry addresses and family
// names: they also say noindex themselves, this keeps crawlers from fetching them at all.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/dashboard", "/admin", "/api/", "/s/", "/login", "/preview", "/files/"] },
    sitemap: `${site}/sitemap.xml`,
  };
}

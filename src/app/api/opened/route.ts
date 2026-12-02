import { and, eq } from "drizzle-orm";
import { getDb, schema } from "@/server/db";
import { bump } from "@/server/stats";

// A guest opened a published invitation (see OpenBeacon). Only counted for a real, live one.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as { slug?: unknown } | null;
  const slug = typeof body?.slug === "string" ? body.slug.toLowerCase().slice(0, 60) : "";
  if (slug) {
    const [live] = await getDb().select({ id: schema.invites.id }).from(schema.invites)
      .where(and(eq(schema.invites.slug, slug), eq(schema.invites.published, true), eq(schema.invites.takenDown, false))).limit(1);
    if (live) await bump("guest_opens");
  }
  return new Response(null, { status: 204 });
}

import { and, eq } from "drizzle-orm";
import { openToGuests } from "@/server/invites";
import { getDb, schema } from "@/server/db";
import { bump } from "@/server/stats";

// A guest opened a published invitation (see OpenBeacon). Only counted for a real, live one.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as { slug?: unknown } | null;
  const slug = typeof body?.slug === "string" ? body.slug.toLowerCase().slice(0, 60) : "";
  if (slug) {
    const [live] = await getDb().select({ id: schema.invites.id }).from(schema.invites)
      .innerJoin(schema.user, eq(schema.user.id, schema.invites.ownerId))
      .where(and(eq(schema.invites.slug, slug), openToGuests)).limit(1);
    if (live) await bump("guest_opens");
  }
  return new Response(null, { status: 204 });
}

import { guestFromLink } from "@/lib/guest-link";
import { inviteForGuests } from "@/server/invites";
import { normalizeConfig } from "@/lib/invite-config";
import { starterFromTemplate, templateByKey } from "@/lib/templates";
import { ogCard } from "@/lib/og-card";
import type { EventType } from "@/lib/types";

// The card WhatsApp and social apps show when a published invitation's link is pasted: the
// same painted card as the studio shows (src/lib/og-card.tsx). With ?g=<guest name> it reads
// "For <guest>" (the name the host wrote into that guest's link). Anything that is not a
// published invitation gets a blank card ("You are invited"), naming no one.
export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const url = new URL(req.url);
  const g = url.searchParams.get("g");
  const found = await inviteForGuests(slug, null);
  const config = found
    ? normalizeConfig(found.row.config, found.row.eventType as EventType)
    : blank();
  const guest = found ? (guestFromLink(g ?? undefined)?.name ?? "") : "";
  const png = await ogCard(config, { origin: url.origin, fallbackTitle: "You are invited", guest });
  return new Response(png.body, {
    headers: {
      "Content-Type": "image/png",
      // A personal card names the guest: only that guest's apps may keep it. The shared
      // card is the same for everyone; its address carries a version (see the page), so a
      // day-long copy never goes stale. Without a published invitation, keep it briefly.
      "Cache-Control": g ? "private, max-age=3600" : found ? "public, max-age=86400, stale-while-revalidate=604800" : "public, max-age=300",
    },
  });
}

function blank() {
  const config = starterFromTemplate(templateByKey("telugu-mandapam")!, "", "");
  return { ...config, event: { ...config.event, dateTime: "" }, venue: { ...config.venue, name: "" } };
}

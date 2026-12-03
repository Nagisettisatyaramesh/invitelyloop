import type { Metadata } from "next";
import Link from "@/components/Link";
import { notFound } from "next/navigation";
import { OG_CARD } from "@/lib/og-card";
import { SHARE_DESCRIPTION } from "@/lib/brand";
import { cache } from "react";
import { displayTitle } from "@/lib/themes";
import { normalizeConfig } from "@/lib/invite-config";
import { guestFromLink } from "@/lib/guest-link";
import { Invitation } from "@/components/invite/Invitation";
import { FirstScreenImages } from "@/lib/first-screen";
import type { EventType } from "@/lib/types";
import { inviteForGuests } from "@/server/invites";
import { currentUser } from "@/server/session";
import { OpenBeacon } from "./OpenBeacon";

// Reads the database (and the visitor's session): rendered per request, never at build.
export const dynamic = "force-dynamic";

type Params = { params: Promise<{ slug: string }>; searchParams: Promise<{ g?: string; c?: string }> };

// Metadata and the page ask for the same invitation; read it once per request.
const load = cache(async (slug: string) => inviteForGuests(slug, await currentUser()));

export async function generateMetadata({ params, searchParams }: Params): Promise<Metadata> {
  const { slug } = await params;
  const { g } = await searchParams;
  const found = await load(slug);
  if (!found) return { title: "Invitation", robots: { index: false, follow: false } };
  const { row } = found;
  const c = normalizeConfig(row.config, row.eventType as EventType);
  const title = displayTitle(c) || "Invitation";
  // The card's address changes whenever the invitation does, so WhatsApp, which keeps a copy
  // of each preview image, shows the new one after an edit.
  const version = `v=${row.updatedAt.getTime().toString(36)}`;
  const guestName = guestFromLink(g)?.name;
  const card = `/s/${row.slug}/og?${version}${guestName ? `&g=${encodeURIComponent(guestName.slice(0, 60))}` : ""}`;
  const full = guestName ? `${title} · Invitation for ${guestName}` : `${title} · You're invited`;
  return {
    // A wedding page holds an address, dates and family names: keep it out of search results.
    robots: { index: false, follow: false },
    title: { absolute: full },
    // The same line the studio shows under "How the link looks in WhatsApp". (The headline,
    // "invite you to their wedding", only reads after the names.)
    description: SHARE_DESCRIPTION,
    openGraph: { title: full, description: SHARE_DESCRIPTION, type: "website", images: [{ url: card, ...OG_CARD }] },
    twitter: { card: "summary_large_image" },
  };
}

export default async function PublicInvite({ params, searchParams }: Params) {
  const { slug } = await params;
  const { g, c: ceremonies } = await searchParams;
  const found = await load(slug);
  if (!found) notFound();
  const { row, preview, ownerBanned } = found;
  const config = normalizeConfig(row.config, row.eventType as EventType);
  return (
    <>
      <FirstScreenImages config={config} />
      <Invitation config={config} slug={row.slug} guest={guestFromLink(g, ceremonies)} />
      {preview ? (
        // Only its host (or an admin) gets here before it is published.
        <p role="status" style={{ position: "fixed", insetInline: 12, top: "calc(12px + env(safe-area-inset-top))", zIndex: 80, margin: "0 auto", width: "fit-content", maxWidth: "calc(100% - 24px)", padding: "8px 16px", borderRadius: 99, background: "#23211fe6", color: "#fffefb", font: "500 .85rem/1.4 system-ui, sans-serif", textAlign: "center" }}>
          {row.takenDown ? "Taken down: guests cannot open this." : ownerBanned ? "Its host is banned: guests cannot open this." : "Preview: guests cannot open this until you publish it."}{" "}
          <Link href="/dashboard" style={{ textDecoration: "underline" }}>Your invitations</Link>
        </p>
      ) : <OpenBeacon slug={row.slug} />}
    </>
  );
}

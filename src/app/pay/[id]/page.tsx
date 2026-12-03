import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import shared from "@/app/landing.module.css";
import styles from "@/app/app.module.css";
import { AppHeader } from "@/components/app/AppHeader";
import { displayTitle } from "@/lib/themes";
import { normalizeConfig } from "@/lib/invite-config";
import type { EventType } from "@/lib/types";
import { manageableInvite } from "@/server/invites";
import { isPaid, price } from "@/server/payments";
import { requireUser } from "@/server/session";
import { TestCheckout } from "./TestCheckout";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Publish your invitation", robots: { index: false, follow: false } };

// Checkout for publishing one invitation. Test mode: no money moves (see server/payments.ts).
export default async function PayPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser(`/pay/${id}`);
  const invite = await manageableInvite(user, id);
  if (!invite) notFound();
  if (invite.published || (await isPaid(id))) redirect(`/dashboard?published=${encodeURIComponent(id)}`);
  const config = normalizeConfig(invite.config, invite.eventType as EventType);
  const { label } = price();
  return (
    <div className={shared.page}>
      <AppHeader user={user} />
      <main className={styles.signIn}>
        <div className={styles.signInCard}>
          <h1>Publish your invitation</h1>
          <p>Publishing puts <strong>{displayTitle(config) || "your invitation"}</strong> live at its own address, ready to share on WhatsApp with your guests.</p>
          <dl className="mt-2 grid grid-cols-[1fr_auto] gap-y-2 border-y py-4 text-sm" style={{ borderColor: "var(--line)" }}>
            <dt>Invitation</dt><dd className="text-right font-medium">{displayTitle(config) || invite.slug}</dd>
            <dt>Web address</dt><dd className="text-right">/s/{invite.slug}</dd>
            <dt>One-time price</dt><dd className="text-right text-lg font-semibold">{label}</dd>
          </dl>
          <p className="text-sm">Includes publishing, sharing on WhatsApp and edits after it is live. Paid once per invitation.</p>
          <TestCheckout inviteId={id} amountLabel={label} />
        </div>
      </main>
    </div>
  );
}

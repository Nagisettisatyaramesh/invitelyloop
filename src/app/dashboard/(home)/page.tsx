import Link from "@/components/Link";
import { Plus } from "lucide-react";
import shared from "@/app/landing.module.css";
import styles from "@/app/app.module.css";
import { InviteArt } from "@/components/app/InviteArt";
import { displayTitle } from "@/lib/themes";
import { normalizeConfig } from "@/lib/invite-config";
import { shortDate } from "@/lib/format";
import type { EventType } from "@/lib/types";
import { listInvites } from "@/server/invites";
import { catalogTemplate } from "@/server/catalog";
import { requireUser } from "@/server/session";
import { and, eq, inArray } from "drizzle-orm";
import { getDb, schema } from "@/server/db";
import { InviteActions } from "./InviteActions";
import { DeleteAccount } from "./DeleteAccount";

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ published?: string }> }) {
  const user = await requireUser("/dashboard");
  const rows = await listInvites(user.id);
  const { published: justPublished } = await searchParams;
  // Which of these invitations are paid for (publishing is a one-time payment).
  const paidIds = new Set(rows.length
    ? (await getDb().select({ inviteId: schema.payments.inviteId }).from(schema.payments)
        .where(and(inArray(schema.payments.inviteId, rows.map((r) => r.id)), eq(schema.payments.status, "paid")))).map((p) => p.inviteId)
    : []);
  const live = rows.find((r) => r.id === justPublished && r.published && !r.takenDown);
  const liveTitle = live ? displayTitle(normalizeConfig(live.config, live.eventType as EventType)) || "Your invitation" : "";
  const designs = await Promise.all(rows.map((row) => catalogTemplate(row.templateKey, { drafts: true })));
  return (
    <main className={`${shared.shell} ${styles.main}`}>
      <div className={styles.titleRow}>
        <div>
          <h1 className={styles.title}>Your <em>invitations</em></h1>
          <p className={styles.lede}>Edit, publish and share them. Each one has its own address.</p>
        </div>
        <Link href="/templates" className={shared.primary}><Plus size={17} aria-hidden="true" style={{ marginRight: 6 }} /> New invitation</Link>
      </div>
      {live && (
        <div role="status" className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl px-5 py-4" style={{ background: "#e3f3e6", border: "1px solid #b9dcc1" }}>
          <div>
            <p className="font-semibold" style={{ color: "#1f6b34" }}>Payment received. {liveTitle} is live.</p>
            <p className="text-sm">Guests can open it at /s/{live.slug}. Share it on WhatsApp below.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a className={shared.primary} href={`https://wa.me/?text=${encodeURIComponent(`You’re invited to ${liveTitle}.\n${process.env.NEXT_PUBLIC_APP_URL ?? ""}/s/${live.slug}`)}`} target="_blank" rel="noopener noreferrer">Share on WhatsApp</a>
            <a className={shared.secondary} href={`/s/${live.slug}`} target="_blank" rel="noopener">Open</a>
          </div>
        </div>
      )}
      {rows.length === 0 ? (
        <div className={styles.empty}>
          <h2>Nothing here yet</h2>
          <p>Pick a design, put in your names and date, and save it. It stays here for you to finish and publish.</p>
          <Link href="/templates" className={shared.primary}>Choose a design</Link>
        </div>
      ) : (
        <ul className={styles.grid}>
          {rows.map((row, i) => {
            const design = designs[i];
            const config = normalizeConfig(row.config, row.eventType as EventType);
            const title = displayTitle(config) || "Untitled invitation";
            const state = row.takenDown ? "down" : row.published ? "live" : "draft";
            return (
              <li key={row.id} className={styles.card}>
                <Link href={`/dashboard/${row.id}`} className={styles.cardArt} aria-label={`Edit ${title}`}>
                  {design && <InviteArt template={design} config={config} />}
                  <span className={styles.status} data-state={state}>{state === "down" ? "Taken down" : state === "live" ? "Live" : "Draft"}</span>
                </Link>
                <div className={styles.cardBody}>
                  <h2 className={styles.cardTitle}>{title}</h2>
                  <p className={styles.cardMeta}>{shortDate(config.event.dateTime, config.event.timezone) || "No date yet"}</p>
                  <p className={styles.cardLink}>/s/{row.slug}{paidIds.has(row.id) && <span style={{ marginLeft: 8, color: "#1f6b34", fontWeight: 600 }}>· Paid</span>}</p>
                </div>
                <InviteActions id={row.id} slug={row.slug} title={title} published={row.published} takenDown={row.takenDown} />
              </li>
            );
          })}
        </ul>
      )}
      <DeleteAccount email={user.email} invitations={rows.length} />
    </main>
  );
}

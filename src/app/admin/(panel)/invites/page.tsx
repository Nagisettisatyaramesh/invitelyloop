import type { Metadata } from "next";
import Link from "@/components/Link";
import { and, desc, eq, inArray, like, or } from "drizzle-orm";
import styles from "@/app/app.module.css";
import { ActionButton } from "@/components/app/ActionButton";
import { normalizeConfig } from "@/lib/invite-config";
import { displayTitle } from "@/lib/themes";
import type { EventType } from "@/lib/types";
import { getDb, schema } from "@/server/db";
import { requireAdmin } from "@/server/session";
import { adminDeleteInvite, setTakenDown } from "@/app/admin/actions";
import { Search } from "@/app/admin/Search";

export const metadata: Metadata = { title: "Invitations" };

export default async function AdminInvites({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireAdmin("/admin/invites");
  const q = ((await searchParams).q ?? "").trim().slice(0, 100);
  const pattern = `%${q.replace(/[%_]/g, "")}%`;
  const rows = await getDb()
    .select({ invite: schema.invites, email: schema.user.email, banned: schema.user.banned })
    .from(schema.invites).innerJoin(schema.user, eq(schema.user.id, schema.invites.ownerId))
    .where(q ? or(like(schema.invites.slug, pattern), like(schema.user.email, pattern)) : undefined)
    .orderBy(desc(schema.invites.updatedAt)).limit(200);
  // The paid payment of each listed invitation (publishing is a one-time payment).
  const paid = new Map((rows.length
    ? await getDb().select({ inviteId: schema.payments.inviteId, amount: schema.payments.amount, provider: schema.payments.provider, paidAt: schema.payments.paidAt })
        .from(schema.payments).where(and(inArray(schema.payments.inviteId, rows.map((r) => r.invite.id)), eq(schema.payments.status, "paid")))
    : []).map((p) => [p.inviteId, p]));
  return (
    <>
      <Search q={q} placeholder="Search by address or host email" />
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead><tr><th>Invitation</th><th>Host</th><th>Status</th><th>Payment</th><th>Updated</th><th>Actions</th></tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={6} className={styles.muted}>No invitations{q ? " match that search" : " yet"}.</td></tr>}
            {rows.map(({ invite: row, email, banned }) => {
              const title = displayTitle(normalizeConfig(row.config, row.eventType as EventType)) || "Untitled";
              return (
                <tr key={row.id}>
                  <td><strong>{title}</strong><br /><span className={styles.muted}>/s/{row.slug} · {row.templateKey}</span></td>
                  <td>{email}</td>
                  <td>{row.takenDown ? <span className={styles.badge} data-tone="bad">Taken down</span> : banned && row.published ? <span className={styles.badge} data-tone="bad" title="Hidden from guests while its host is banned">Host banned</span> : row.published ? <span className={styles.badge} data-tone="good">Live</span> : <span className={styles.badge}>Draft</span>}</td>
                  <td>{(() => {
                    const pay = paid.get(row.id);
                    return pay
                      ? <><span className={styles.badge} data-tone="good">Paid ₹{(pay.amount / 100).toFixed(pay.amount % 100 ? 2 : 0)}</span>{pay.provider === "test" && <><br /><span className={styles.muted}>test payment</span></>}</>
                      : <span className={styles.muted}>Not paid</span>;
                  })()}</td>
                  <td>{row.updatedAt.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</td>
                  <td className={styles.actions}>
                    <a className={styles.button} href={`/s/${row.slug}`} target="_blank" rel="noopener">Open</a>
                    <Link className={styles.button} href={`/dashboard/${row.id}`}>Edit</Link>
                    {row.takenDown
                      ? <ActionButton action={setTakenDown.bind(null, row.id, false, "")} label="Restore" />
                      : <ActionButton action={setTakenDown.bind(null, row.id, true, "")} label="Take down" confirm="Take down now" />}
                    <ActionButton action={adminDeleteInvite.bind(null, row.id)} label="Delete" kind="danger" confirm="Delete for good" />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}

import { count, eq, gte, sum } from "drizzle-orm";
import styles from "@/app/app.module.css";
import { getDb, schema } from "@/server/db";
import { METRICS, type Metric } from "@/server/stats";
import { openToGuests } from "@/server/invites";
import { requireAdmin } from "@/server/session";

const LABELS: Record<Metric, string> = { signups: "Sign-ups", invites_created: "Invitations made", invites_published: "Published", guest_opens: "Guest opens" };

export default async function AdminOverview() {
  await requireAdmin("/admin");
  const db = getDb();
  const days = Array.from({ length: 30 }, (_, i) => new Date(Date.now() - i * 864e5).toISOString().slice(0, 10));
  const [[hosts], [invites], [live], [opens], rows] = await Promise.all([
    db.select({ n: count() }).from(schema.user),
    db.select({ n: count() }).from(schema.invites),
    db.select({ n: count() }).from(schema.invites).innerJoin(schema.user, eq(schema.user.id, schema.invites.ownerId)).where(openToGuests),
    db.select({ n: sum(schema.dailyStats.count) }).from(schema.dailyStats).where(eq(schema.dailyStats.metric, "guest_opens")),
    db.select().from(schema.dailyStats).where(gte(schema.dailyStats.date, days.at(-1)!)),
  ]);
  const at = (date: string, metric: Metric) => rows.find((r) => r.date === date && r.metric === metric)?.count ?? 0;
  const last30 = (metric: Metric) => rows.filter((r) => r.metric === metric).reduce((total, r) => total + r.count, 0);
  const shown = days.filter((date) => METRICS.some((m) => at(date, m)));
  return (
    <>
      <div className={styles.stats}>
        <div className={styles.stat}><strong>{hosts.n}</strong><span>Hosts</span><small>{last30("signups")} joined in the last 30 days</small></div>
        <div className={styles.stat}><strong>{invites.n}</strong><span>Invitations</span><small>{last30("invites_created")} made in the last 30 days</small></div>
        <div className={styles.stat}><strong>{live.n}</strong><span>Live now</span><small>{last30("invites_published")} published in the last 30 days</small></div>
        <div className={styles.stat}><strong>{Number(opens.n ?? 0)}</strong><span>Guest opens</span><small>{last30("guest_opens")} in the last 30 days</small></div>
      </div>
      <section className={styles.panel}>
        <h2>Last 30 days</h2>
        {shown.length === 0 ? <p className={styles.muted}>Nothing yet. Numbers show here from the first sign-up.</p> : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead><tr><th>Day</th>{METRICS.map((m) => <th key={m}>{LABELS[m]}</th>)}</tr></thead>
              <tbody>
                {shown.map((date) => (
                  <tr key={date}>
                    <td>{new Date(`${date}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", weekday: "short", timeZone: "UTC" })}</td>
                    {METRICS.map((m) => <td key={m}>{at(date, m) || <span className={styles.muted}>0</span>}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}

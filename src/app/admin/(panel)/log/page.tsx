import type { Metadata } from "next";
import { desc, eq } from "drizzle-orm";
import styles from "@/app/app.module.css";
import { getDb, schema } from "@/server/db";
import { requireAdmin } from "@/server/session";

export const metadata: Metadata = { title: "Activity" };

const ACTIONS: Record<string, string> = {
  take_down: "Took down", restore: "Restored", delete_invite: "Deleted invitation", ban: "Banned", unban: "Unbanned",
  set_role: "Changed role", delete_user: "Deleted host", template_status: "Design status", feature: "Featured",
  unfeature: "Unfeatured", edit_invite: "Edited invitation", move: "Moved design", save_template: "Saved design", delete_template: "Deleted design",
};

export default async function AdminLog() {
  await requireAdmin("/admin/log");
  const rows = await getDb().select({ entry: schema.adminLog, email: schema.user.email })
    .from(schema.adminLog).leftJoin(schema.user, eq(schema.user.id, schema.adminLog.adminId))
    .orderBy(desc(schema.adminLog.createdAt), desc(schema.adminLog.id)).limit(150);
  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead><tr><th>When</th><th>Admin</th><th>Did</th><th>To</th><th>Note</th></tr></thead>
        <tbody>
          {rows.length === 0 && <tr><td colSpan={5} className={styles.muted}>No admin actions yet.</td></tr>}
          {rows.map(({ entry, email }) => (
            <tr key={entry.id}>
              <td>{entry.createdAt.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" })}</td>
              <td>{email ?? <span className={styles.muted}>Deleted account</span>}</td>
              <td>{ACTIONS[entry.action] ?? entry.action}</td>
              <td className={styles.muted}>{entry.target}</td>
              <td>{entry.note ?? ""}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

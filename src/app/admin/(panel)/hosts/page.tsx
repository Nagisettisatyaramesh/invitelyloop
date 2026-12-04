import type { Metadata } from "next";
import { count, desc, eq, like, or } from "drizzle-orm";
import styles from "@/app/app.module.css";
import { ActionButton } from "@/components/app/ActionButton";
import { getDb, schema } from "@/server/db";
import { requireAdmin } from "@/server/session";
import { deleteHost, setAdmin, setBanned } from "@/app/admin/actions";
import { Search } from "@/app/admin/Search";

export const metadata: Metadata = { title: "Hosts" };

export default async function AdminHosts({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const me = await requireAdmin("/admin/hosts");
  const q = ((await searchParams).q ?? "").trim().slice(0, 100);
  const pattern = `%${q.replace(/[%_]/g, "")}%`;
  const rows = await getDb()
    .select({ id: schema.user.id, name: schema.user.name, email: schema.user.email, role: schema.user.role, banned: schema.user.banned, createdAt: schema.user.createdAt, invites: count(schema.invites.id) })
    .from(schema.user).leftJoin(schema.invites, eq(schema.invites.ownerId, schema.user.id))
    .where(q ? or(like(schema.user.email, pattern), like(schema.user.name, pattern)) : undefined)
    .groupBy(schema.user.id).orderBy(desc(schema.user.createdAt)).limit(200);
  return (
    <>
      <Search q={q} placeholder="Search by email or name" />
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead><tr><th>Host</th><th>Joined</th><th>Invitations</th><th>Role</th><th>Actions</th></tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={5} className={styles.muted}>No hosts{q ? " match that search" : " yet"}.</td></tr>}
            {rows.map((u) => (
              <tr key={u.id}>
                <td><strong>{u.name}</strong><br /><span className={styles.muted}>{u.email}</span></td>
                <td>{u.createdAt.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</td>
                <td><a className={styles.button} href={`/admin/invites?q=${encodeURIComponent(u.email)}`} aria-label={`${u.invites} invitations by ${u.email}`}>{u.invites}</a></td>
                <td>
                  {u.role === "admin" ? <span className={styles.badge} data-tone="good">Admin</span> : <span className={styles.badge}>Host</span>}
                  {u.banned && <> <span className={styles.badge} data-tone="bad">Banned</span></>}
                </td>
                <td className={styles.actions}>
                  {u.id === me.id ? <span className={styles.muted}>You</span> : <>
                    <ActionButton action={setBanned.bind(null, u.id, !u.banned, "")} label={u.banned ? "Unban" : "Ban"} confirm={u.banned ? undefined : "Ban and sign out"} />
                    <ActionButton action={setAdmin.bind(null, u.id, u.role !== "admin")} label={u.role === "admin" ? "Remove admin" : "Make admin"} confirm={u.role === "admin" ? undefined : "Give full control"} />
                    <ActionButton action={deleteHost.bind(null, u.id)} label="Delete" kind="danger" confirm={`Delete account and ${u.invites} invitation${u.invites === 1 ? "" : "s"}`} />
                  </>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

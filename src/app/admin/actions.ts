"use server";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { parseTemplate, TEMPLATE_KEY_RE } from "@/lib/template-schema";
import { TEMPLATES } from "@/lib/templates";
import { getAuth } from "@/server/auth";
import { fullCatalog, type TemplateStatus } from "@/server/catalog";
import { getDb, schema } from "@/server/db";
import type { Failure, Result } from "@/server/invites";
import { currentUser, type SignedIn } from "@/server/session";

// Admin-only changes. Each one checks the caller again (a page check is not enough: actions
// can be called directly) and is written to the admin log.

async function asAdmin(): Promise<SignedIn | Failure> {
  const user = await currentUser();
  return user?.isAdmin ? user : { error: "Only admins can do this." };
}
const failed = (x: SignedIn | Failure): x is Failure => "error" in x;

async function log(admin: SignedIn, action: string, target: string, note?: string) {
  await getDb().insert(schema.adminLog).values({ adminId: admin.id, action, target, note: note ?? null });
}

function refreshGallery(key?: string) {
  revalidatePath("/templates");
  revalidatePath("/admin/templates");
  if (key) revalidatePath(`/templates/${key}`);
}

// ---- Invitations

export async function setTakenDown(id: string, takenDown: boolean, reason = ""): Promise<Result> {
  const admin = await asAdmin();
  if (failed(admin)) return admin;
  const done = await getDb().update(schema.invites).set({ takenDown, updatedAt: new Date() }).where(eq(schema.invites.id, id)).returning({ id: schema.invites.id });
  if (!done.length) return { error: "That invitation no longer exists." };
  await log(admin, takenDown ? "take_down" : "restore", `invite:${id}`, reason.slice(0, 300) || undefined);
  revalidatePath("/admin/invites");
  return { ok: true };
}

export async function adminDeleteInvite(id: string): Promise<Result> {
  const admin = await asAdmin();
  if (failed(admin)) return admin;
  const [row] = await getDb().delete(schema.invites).where(eq(schema.invites.id, id)).returning({ slug: schema.invites.slug });
  if (!row) return { error: "That invitation no longer exists." };
  await log(admin, "delete_invite", `invite:${id}`, row.slug);
  revalidatePath("/admin/invites");
  return { ok: true };
}

// ---- Hosts (through Better Auth's admin API, which also ends a banned person's sessions)

async function onOther(userId: string): Promise<SignedIn | Failure> {
  const admin = await asAdmin();
  if (failed(admin)) return admin;
  if (userId === admin.id) return { error: "You cannot do this to your own account." };
  return admin;
}

export async function setBanned(userId: string, banned: boolean, reason = ""): Promise<Result> {
  const admin = await onOther(userId);
  if (failed(admin)) return admin;
  const h = await headers();
  const auth = getAuth();
  const ok = banned
    ? await auth.api.banUser({ body: { userId, banReason: reason.slice(0, 300) || undefined }, headers: h }).then(() => true, () => false)
    : await auth.api.unbanUser({ body: { userId }, headers: h }).then(() => true, () => false);
  if (!ok) return { error: "That did not work. Reload and try again." };
  await log(admin, banned ? "ban" : "unban", `user:${userId}`, reason.slice(0, 300) || undefined);
  revalidatePath("/admin/hosts");
  return { ok: true };
}

export async function setAdmin(userId: string, makeAdmin: boolean): Promise<Result> {
  const admin = await onOther(userId);
  if (failed(admin)) return admin;
  const ok = await getAuth().api.setRole({ body: { userId, role: makeAdmin ? "admin" : "user" }, headers: await headers() }).then(() => true, () => false);
  if (!ok) return { error: "That did not work. Reload and try again." };
  await log(admin, "set_role", `user:${userId}`, makeAdmin ? "admin" : "user");
  revalidatePath("/admin/hosts");
  return { ok: true };
}

// Removes the account, its sign-ins and (by cascade) all its invitations.
export async function deleteHost(userId: string): Promise<Result> {
  const admin = await onOther(userId);
  if (failed(admin)) return admin;
  // Their invitations go first, explicitly (not left to the database's cascade), so none can
  // stay live without a host.
  const removed = await getDb().delete(schema.invites).where(eq(schema.invites.ownerId, userId)).returning({ id: schema.invites.id });
  const ok = await getAuth().api.removeUser({ body: { userId }, headers: await headers() }).then(() => true, () => false);
  if (!ok) return { error: "That did not work. Reload and try again." };
  await log(admin, "delete_user", `user:${userId}`, `${removed.length} invitation${removed.length === 1 ? "" : "s"} deleted`);
  revalidatePath("/admin/hosts");
  revalidatePath("/admin/invites");
  return { ok: true };
}

// ---- The gallery

async function upsertSwitch(key: string, set: Partial<typeof schema.templates.$inferInsert>) {
  await getDb().insert(schema.templates).values({ key, ...set }).onConflictDoUpdate({ target: schema.templates.key, set: { ...set, updatedAt: new Date() } });
}

export async function setTemplateStatus(key: string, status: TemplateStatus): Promise<Result> {
  const admin = await asAdmin();
  if (failed(admin)) return admin;
  const entry = (await fullCatalog()).find((e) => e.template.key === key);
  if (!entry) return { error: "That design no longer exists." };
  if (entry.builtIn && status === "draft") return { error: "Built-in designs are live or hidden." };
  await upsertSwitch(key, { status });
  await log(admin, "template_status", `template:${key}`, status);
  refreshGallery(key);
  return { ok: true };
}

export async function setFeatured(key: string, featured: boolean): Promise<Result> {
  const admin = await asAdmin();
  if (failed(admin)) return admin;
  await upsertSwitch(key, { featured });
  await log(admin, featured ? "feature" : "unfeature", `template:${key}`);
  refreshGallery(key);
  return { ok: true };
}

// Moves a design one place up or down in the gallery: the whole order is written, so it is
// always complete and unambiguous.
export async function moveTemplate(key: string, direction: -1 | 1): Promise<Result> {
  const admin = await asAdmin();
  if (failed(admin)) return admin;
  const keys = (await fullCatalog()).map((e) => e.template.key);
  const from = keys.indexOf(key);
  const to = from + direction;
  if (from < 0 || to < 0 || to >= keys.length) return { ok: true };
  [keys[from], keys[to]] = [keys[to], keys[from]];
  for (const [i, k] of keys.entries()) await upsertSwitch(k, { sortOrder: i });
  await log(admin, "move", `template:${key}`, direction < 0 ? "up" : "down");
  refreshGallery();
  return { ok: true };
}

// A design an admin made (from a built-in base), saved as a draft until switched live.
export async function saveTemplate(key: string, data: unknown, baseKey: string | null): Promise<Result> {
  const admin = await asAdmin();
  if (failed(admin)) return admin;
  if (!TEMPLATE_KEY_RE.test(key)) return { error: "Use 3 to 60 lowercase letters, numbers and hyphens for the key." };
  if (TEMPLATES.some((t) => t.key === key)) return { error: "A built-in design already uses that key. Pick another." };
  const parsed = parseTemplate(key, data);
  if (!parsed) return { error: "Give the design a name." };
  const { key: _key, ...clean } = parsed;
  const base = baseKey && TEMPLATES.some((t) => t.key === baseKey) ? baseKey : null;
  await getDb().insert(schema.templates).values({ key, baseKey: base, data: clean, status: "draft" })
    .onConflictDoUpdate({ target: schema.templates.key, set: { data: clean, updatedAt: new Date() } });
  await log(admin, "save_template", `template:${key}`);
  refreshGallery(key);
  return { ok: true };
}

export async function deleteTemplate(key: string): Promise<Result> {
  const admin = await asAdmin();
  if (failed(admin)) return admin;
  if (TEMPLATES.some((t) => t.key === key)) return { error: "Built-in designs can be hidden, not deleted." };
  await getDb().delete(schema.templates).where(eq(schema.templates.key, key));
  await log(admin, "delete_template", `template:${key}`);
  refreshGallery(key);
  return { ok: true };
}

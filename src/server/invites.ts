import "server-only";
import { and, desc, eq } from "drizzle-orm";
import { normalizeConfig } from "@/lib/invite-config";
import { previewFromDraft } from "@/lib/template-draft";
import { starterFromTemplate, type Template } from "@/lib/templates";
import { displayTitle } from "@/lib/themes";
import { slugify } from "@/lib/format";
import type { EventType, InviteConfig } from "@/lib/types";
import { catalogTemplate } from "./catalog";
import { getDb, schema } from "./db";
import type { SignedIn } from "./session";
import { bump } from "./stats";

export type InviteRow = typeof schema.invites.$inferSelect;
export type Failure = { ok?: false; error: string; needsPayment?: boolean };
export type Result<T = object> = ({ ok: true; error?: undefined } & T) | Failure;

export const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{1,48}[a-z0-9])?$/;
const RESERVED = new Set(["www", "app", "api", "admin", "mail", "preview", "dashboard", "login", "templates", "tools", "privacy", "terms", "s"]);
const MAX_DRAFT = 40_000; // characters of JSON: far above any real invitation

// The invitation guests see: the design's starting wording (never the sample's made-up details,
// such as its wedding party or hotels) with the host's edits and names.
export function hostConfig(template: Template, draft: Record<string, string>): InviteConfig {
  return normalizeConfig(previewFromDraft(starterFromTemplate(template, "", ""), draft), template.type as EventType);
}

// Only string fields survive, within a size cap.
export function cleanDraft(input: unknown): Record<string, string> | null {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const draft = Object.fromEntries(Object.entries(input).filter((e): e is [string, string] => typeof e[1] === "string" && e[0].length <= 40));
  return JSON.stringify(draft).length <= MAX_DRAFT ? draft : null;
}

const validSlug = (slug: string) => SLUG_RE.test(slug) && !RESERVED.has(slug);

async function slugTaken(slug: string, exceptId?: string) {
  const [row] = await getDb().select({ id: schema.invites.id }).from(schema.invites).where(eq(schema.invites.slug, slug)).limit(1);
  return Boolean(row && row.id !== exceptId);
}

// A free address from the host's choice or the invitation's names: aarav-meera, aarav-meera-2...
async function freeSlug(wanted: string): Promise<string> {
  let base = slugify(wanted).slice(0, 44).replace(/-+$/, "");
  if (!validSlug(base)) base = `invite-${crypto.randomUUID().slice(0, 6)}`;
  for (let n = 1; n < 50; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    if (validSlug(slug) && !(await slugTaken(slug))) return slug;
  }
  return `${base}-${crypto.randomUUID().slice(0, 6)}`;
}

// The invitation if this person may manage it (its host, or an admin); otherwise null.
export async function manageableInvite(user: SignedIn, id: string): Promise<InviteRow | null> {
  const [row] = await getDb().select().from(schema.invites).where(eq(schema.invites.id, id)).limit(1);
  return row && (row.ownerId === user.id || user.isAdmin) ? row : null;
}

export function listInvites(ownerId: string) {
  return getDb().select().from(schema.invites).where(eq(schema.invites.ownerId, ownerId)).orderBy(desc(schema.invites.updatedAt));
}

export async function createInvite(user: SignedIn, templateKey: string, input: unknown): Promise<Result<{ id: string; slug: string }>> {
  const template = await catalogTemplate(templateKey, { drafts: user.isAdmin });
  if (!template) return { error: "This design is no longer available." };
  const draft = cleanDraft(input);
  if (!draft) return { error: "That invitation could not be read. Please try again." };
  const config = hostConfig(template, draft);
  if (draft.slug && !validSlug(slugify(draft.slug))) return { error: "Pick a web address with letters, numbers and hyphens, 3 to 50 characters." };
  const slug = await freeSlug(draft.slug || displayTitle(config) || template.key);
  const id = crypto.randomUUID();
  await getDb().insert(schema.invites).values({ id, ownerId: user.id, slug, templateKey: template.key, eventType: template.type, draft: { ...draft, slug }, config });
  await bump("invites_created");
  return { ok: true, id, slug };
}

export async function saveInvite(user: SignedIn, id: string, input: unknown): Promise<Result<{ slug: string }>> {
  const row = await manageableInvite(user, id);
  if (!row) return { error: "This invitation was not found." };
  const template = await catalogTemplate(row.templateKey, { drafts: true });
  if (!template) return { error: "This invitation's design is no longer available." };
  const draft = cleanDraft(input);
  if (!draft) return { error: "That invitation could not be read. Please try again." };
  const slug = draft.slug ? slugify(draft.slug) : row.slug;
  if (!validSlug(slug)) return { error: "Pick a web address with letters, numbers and hyphens, 3 to 50 characters." };
  if (slug !== row.slug && (await slugTaken(slug, id))) return { error: `${slug} is taken. Try another web address.` };
  await getDb().update(schema.invites)
    .set({ draft: { ...draft, slug }, config: hostConfig(template, draft), slug, updatedAt: new Date() })
    .where(eq(schema.invites.id, id));
  // An admin editing someone's invitation is an admin action: it goes in the log.
  if (row.ownerId !== user.id) await getDb().insert(schema.adminLog).values({ adminId: user.id, action: "edit_invite", target: `invite:${id}`, note: slug });
  return { ok: true, slug };
}

export async function setPublished(user: SignedIn, id: string, published: boolean): Promise<Result> {
  const row = await manageableInvite(user, id);
  if (!row) return { error: "This invitation was not found." };
  if (published && row.takenDown) return { error: "This invitation was taken down and cannot be published." };
  // Publishing needs a payment (server/payments.ts), once per invitation. Admins publishing on
  // a host's behalf are not charged.
  if (published && !row.published && !user.isAdmin) {
    const [paid] = await getDb().select({ id: schema.payments.id }).from(schema.payments)
      .where(and(eq(schema.payments.inviteId, id), eq(schema.payments.status, "paid"))).limit(1);
    if (!paid) return { error: "Publishing needs a one-time payment.", needsPayment: true };
  }
  await getDb().update(schema.invites).set({ published, updatedAt: new Date() }).where(eq(schema.invites.id, id));
  if (published && !row.published) await bump("invites_published");
  return { ok: true };
}

export async function duplicateInvite(user: SignedIn, id: string): Promise<Result<{ id: string }>> {
  const row = await manageableInvite(user, id);
  if (!row) return { error: "This invitation was not found." };
  const slug = await freeSlug(row.slug);
  const copy = crypto.randomUUID();
  // The copy belongs to whoever made it, starts as a draft, and has its own address. A copy of
  // a taken-down invitation is taken down too, so copying cannot bring it back.
  await getDb().insert(schema.invites).values({ id: copy, ownerId: user.id, slug, templateKey: row.templateKey, eventType: row.eventType, draft: { ...row.draft, slug }, config: row.config, takenDown: row.takenDown });
  await bump("invites_created");
  return { ok: true, id: copy };
}

export async function deleteInvite(user: SignedIn, id: string): Promise<Result> {
  const row = await manageableInvite(user, id);
  if (!row) return { error: "This invitation was not found." };
  await getDb().delete(schema.invites).where(and(eq(schema.invites.id, id)));
  return { ok: true };
}

// The invitation at /s/<slug>: published and not taken down, for anyone. Its host and admins
// also see it before publishing (marked as a preview), so they can check the real address.
// What guests can open: published, not taken down, and its host not banned. A ban hides the
// host's invitations without changing them, so lifting the ban brings them back, and an
// admin's own take-down stays as it was.
export const openToGuests = and(eq(schema.invites.published, true), eq(schema.invites.takenDown, false), eq(schema.user.banned, false));

export async function inviteForGuests(slug: string, viewer: SignedIn | null): Promise<{ row: InviteRow; preview: boolean; ownerBanned: boolean } | null> {
  const [found] = await getDb().select({ row: schema.invites, ownerBanned: schema.user.banned }).from(schema.invites)
    .innerJoin(schema.user, eq(schema.user.id, schema.invites.ownerId))
    .where(eq(schema.invites.slug, slug.toLowerCase())).limit(1);
  if (!found) return null;
  const { row, ownerBanned } = found;
  if (row.published && !row.takenDown && !ownerBanned) return { row, preview: false, ownerBanned };
  if (viewer && (viewer.id === row.ownerId || viewer.isAdmin)) return { row, preview: true, ownerBanned };
  return null;
}

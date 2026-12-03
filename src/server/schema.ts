import { sql } from "drizzle-orm";
import { blob, index, integer, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";

// One SQLite schema for both places it runs: a local file in development (libsql) and
// Cloudflare D1 in production. Migrations are generated from this file (npm run db:generate).

const created = () => integer("created_at", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`);
const updated = () => integer("updated_at", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`);

// Better Auth's tables (with the admin plugin's role and ban columns).
export const user = sqliteTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: integer("email_verified", { mode: "boolean" }).notNull().default(false),
  image: text("image"),
  role: text("role").notNull().default("user"), // "user" (a host) or "admin"
  banned: integer("banned", { mode: "boolean" }).notNull().default(false),
  banReason: text("ban_reason"),
  banExpires: integer("ban_expires", { mode: "timestamp_ms" }),
  createdAt: created(),
  updatedAt: updated(),
});

export const session = sqliteTable("session", {
  id: text("id").primaryKey(),
  expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
  token: text("token").notNull().unique(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  impersonatedBy: text("impersonated_by"),
  createdAt: created(),
  updatedAt: updated(),
}, (t) => [index("session_user_idx").on(t.userId)]);

export const account = sqliteTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: integer("access_token_expires_at", { mode: "timestamp_ms" }),
  refreshTokenExpiresAt: integer("refresh_token_expires_at", { mode: "timestamp_ms" }),
  scope: text("scope"),
  password: text("password"),
  createdAt: created(),
  updatedAt: updated(),
}, (t) => [index("account_user_idx").on(t.userId)]);

export const verification = sqliteTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
  createdAt: created(),
  updatedAt: updated(),
}, (t) => [index("verification_identifier_idx").on(t.identifier)]);

// A host's invitation. `draft` is what the studio edits (its fields, as strings); `config` is
// the finished invitation computed from it when saved, so a published page never changes
// because a template's sample wording did.
export const invites = sqliteTable("invites", {
  id: text("id").primaryKey(),
  ownerId: text("owner_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  slug: text("slug").notNull().unique(),
  templateKey: text("template_key").notNull(),
  eventType: text("event_type").notNull(),
  draft: text("draft", { mode: "json" }).$type<Record<string, string>>().notNull(),
  config: text("config", { mode: "json" }).notNull(),
  published: integer("published", { mode: "boolean" }).notNull().default(false),
  takenDown: integer("taken_down", { mode: "boolean" }).notNull().default(false),
  createdAt: created(),
  updatedAt: updated(),
}, (t) => [index("invites_owner_idx").on(t.ownerId)]);

// The gallery: a row per built-in design the admin has switched (hidden, featured, moved),
// and a row per design the admin made (`data` holds it, from a built-in base).
export const templates = sqliteTable("templates", {
  key: text("key").primaryKey(),
  baseKey: text("base_key"), // the built-in design an admin-made one started from
  data: text("data", { mode: "json" }).$type<Record<string, unknown>>(), // null for a built-in design
  status: text("status", { enum: ["live", "hidden", "draft"] }).notNull().default("live"),
  sortOrder: integer("sort_order"),
  featured: integer("featured", { mode: "boolean" }).notNull().default(false),
  updatedAt: updated(),
});

// Counts per day, nothing personal: signups, invites_created, invites_published, guest_opens.
export const dailyStats = sqliteTable("daily_stats", {
  date: text("date").notNull(), // yyyy-mm-dd (UTC)
  metric: text("metric").notNull(),
  count: integer("count").notNull().default(0),
}, (t) => [primaryKey({ columns: [t.date, t.metric] })]);

// What admins did, and to what.
export const adminLog = sqliteTable("admin_log", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  adminId: text("admin_id").notNull(),
  action: text("action").notNull(), // "take_down", "restore", "ban", "set_role", ...
  target: text("target").notNull(), // "invite:<id>", "user:<id>", "template:<key>"
  note: text("note"),
  createdAt: created(),
}, (t) => [index("admin_log_created_idx").on(t.createdAt)]);

// Uploaded images kept in the database, for hosts without R2 (Vercel, a VPS). Small: the studio
// shrinks photos to at most 1600 px before uploading, and the server caps them at 5 MB.
export const uploads = sqliteTable("uploads", {
  name: text("name").primaryKey(), // <24 random characters>.<jpg|png|webp>, served at /files/<name>
  contentType: text("content_type").notNull(),
  data: blob("data", { mode: "buffer" }).notNull(),
  createdAt: created(),
});

// Payments for publishing an invitation: one paid row unlocks that invitation for good
// (unpublishing and publishing again is free). `provider` is "test" (the built-in test
// checkout, no money moves) until a real gateway such as Razorpay is added.
export const payments = sqliteTable("payments", {
  id: text("id").primaryKey(),
  inviteId: text("invite_id").notNull().references(() => invites.id, { onDelete: "cascade" }),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  amount: integer("amount").notNull(), // in paise: 19900 is ₹199
  currency: text("currency").notNull().default("INR"),
  provider: text("provider").notNull(), // "test" now; "razorpay" later
  status: text("status", { enum: ["created", "paid", "failed"] }).notNull().default("created"),
  providerRef: text("provider_ref"), // the gateway's payment id
  createdAt: created(),
  paidAt: integer("paid_at", { mode: "timestamp_ms" }),
}, (t) => [index("payments_invite_idx").on(t.inviteId), index("payments_user_idx").on(t.userId)]);

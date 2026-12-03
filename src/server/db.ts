import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { drizzle, type DrizzleD1Database } from "drizzle-orm/d1";
import { drizzle as drizzleLibsql } from "drizzle-orm/libsql";
import { createClient } from "@libsql/client";
import * as schema from "./schema";

// The database, SQLite everywhere, with the same schema and migrations (drizzle/):
// - DATABASE_URL set: libSQL. A Turso database (libsql://..., with DATABASE_AUTH_TOKEN) on
//   Vercel or any Node host, or a plain file (file:./data/invitely.db) on a server of your own
//   such as a Hostinger VPS. Migrate it with: npm run db:migrate:libsql
// - Otherwise: Cloudflare D1, the DB binding in wrangler.jsonc (emulated by wrangler locally).
// The query builder is the same for both; only D1-specific results (.run()) would differ, and
// the app does not use them.
export type Db = DrizzleD1Database<typeof schema>;

// One Drizzle wrapper per D1 binding (the binding stays the same while a worker is warm).
const made = new WeakMap<object, Db>();
let libsql: Db | undefined;

export const usingLibsql = () => Boolean(process.env.DATABASE_URL);

export function getDb(): Db {
  if (usingLibsql()) {
    libsql ??= drizzleLibsql(createClient({ url: process.env.DATABASE_URL!, authToken: process.env.DATABASE_AUTH_TOKEN || undefined }), { schema }) as unknown as Db;
    return libsql;
  }
  const d1 = getCloudflareContext().env.DB;
  let db = made.get(d1);
  if (!db) made.set(d1, (db = drizzle(d1, { schema })));
  return db;
}

export { schema };

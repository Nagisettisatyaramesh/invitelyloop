import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { drizzle, type DrizzleD1Database } from "drizzle-orm/d1";
import * as schema from "./schema";

// The database: Cloudflare D1 (SQLite), the DB binding in wrangler.jsonc. Locally it is the
// same thing, emulated by wrangler (npm run dev / npm run preview), so the code that runs in
// tests is the code that runs live. It only exists inside a request.
export type Db = DrizzleD1Database<typeof schema>;

// One Drizzle wrapper per binding (the binding stays the same while a worker is warm).
const made = new WeakMap<object, Db>();

export function getDb(): Db {
  const d1 = getCloudflareContext().env.DB;
  let db = made.get(d1);
  if (!db) made.set(d1, (db = drizzle(d1, { schema })));
  return db;
}

export { schema };

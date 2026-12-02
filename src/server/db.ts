import "server-only";
import { createClient } from "@libsql/client";
import { drizzle, type LibSQLDatabase } from "drizzle-orm/libsql";
import * as schema from "./schema";

// The database, asked for per request (getDb()), never held at import time: on Cloudflare the
// D1 binding only exists inside a request, and this is the one place that will change.
// Locally it is a SQLite file, data/invite-loop.db, created by `npm run db:migrate`.
export type Db = LibSQLDatabase<typeof schema>;

const globalDb = globalThis as unknown as { inviteLoopDb?: Db };

export function getDb(): Db {
  if (!globalDb.inviteLoopDb) {
    const client = createClient({ url: process.env.DATABASE_URL || "file:data/invite-loop.db" });
    globalDb.inviteLoopDb = drizzle(client, { schema });
  }
  return globalDb.inviteLoopDb;
}

export { schema };

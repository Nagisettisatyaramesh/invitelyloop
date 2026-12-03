#!/usr/bin/env node
// Brings a libSQL database up to date with drizzle/ (npm run db:migrate:libsql): a Turso database
// (DATABASE_URL=libsql://..., DATABASE_AUTH_TOKEN=...) for Vercel, or a SQLite file on your own
// server (DATABASE_URL=file:./data/invitely.db), e.g. a Hostinger VPS. Safe to run again: only
// migrations not applied yet are run. (Cloudflare D1 is migrated by wrangler instead.)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const url = process.env.DATABASE_URL;
if (!url) {
  console.error("Set DATABASE_URL (libsql://... with DATABASE_AUTH_TOKEN, or file:./data/invitely.db).");
  process.exit(1);
}
if (url.startsWith("file:")) fs.mkdirSync(path.dirname(path.resolve(root, url.slice(5))), { recursive: true });

const client = createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN || undefined });
await migrate(drizzle(client), { migrationsFolder: path.join(root, "drizzle") });
console.log("Database is up to date.");
client.close();

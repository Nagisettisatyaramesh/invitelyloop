#!/usr/bin/env node
// Brings the local database (data/invite-loop.db, or DATABASE_URL) up to date with the
// migrations in drizzle/. Safe to run any time; npm run dev runs it first.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(root);
const url = process.env.DATABASE_URL || "file:data/invite-loop.db";
if (url.startsWith("file:")) fs.mkdirSync(path.dirname(url.slice(5)), { recursive: true });
const client = createClient({ url });
await migrate(drizzle(client), { migrationsFolder: "drizzle" });
client.close();
console.log(`Database ready: ${url}`);

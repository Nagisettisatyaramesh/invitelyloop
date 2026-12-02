import "server-only";
import { sql } from "drizzle-orm";
import { getDb, schema } from "./db";

export const METRICS = ["signups", "invites_created", "invites_published", "guest_opens"] as const;
export type Metric = (typeof METRICS)[number];

// Adds one to today's count of a metric. Counts only: no visitor, address or invitation is kept.
// A failed count never fails what the visitor was doing.
export async function bump(metric: Metric) {
  const date = new Date().toISOString().slice(0, 10);
  await getDb().insert(schema.dailyStats).values({ date, metric, count: 1 })
    .onConflictDoUpdate({ target: [schema.dailyStats.date, schema.dailyStats.metric], set: { count: sql`${schema.dailyStats.count} + 1` } })
    .catch((error) => console.error("stats:", metric, error));
}

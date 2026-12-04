"use server";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/server/db";

// Whether an email may use the admin sign-in: listed in ADMIN_EMAILS, or an existing account an
// admin made admin. Checked before a code is emailed from /admin/login.
export async function isAdminEmail(raw: string): Promise<boolean> {
  const email = raw.trim().toLowerCase();
  if (!email) return false;
  const listed = (process.env.ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
  if (listed.includes(email)) return true;
  const [row] = await getDb().select({ role: schema.user.role }).from(schema.user).where(eq(schema.user.email, email)).limit(1);
  return row?.role === "admin";
}

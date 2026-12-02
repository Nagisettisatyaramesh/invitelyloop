import "server-only";
import type { BetterAuthOptions } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { getDb, schema } from "./db";
import { bump } from "./stats";

// Email addresses that are made admins when they first sign in (comma separated).
const adminEmails = () => new Set((process.env.ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean));

export const googleConfigured = () => Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

// Everything but the plugins, shared by the real auth (auth.ts) and the local test sign-in.
export function authOptions() {
  return {
    appName: "Invite Loop",
    baseURL: process.env.BETTER_AUTH_URL,
    secret: process.env.BETTER_AUTH_SECRET,
    database: drizzleAdapter(getDb(), {
      provider: "sqlite",
      schema: { user: schema.user, session: schema.session, account: schema.account, verification: schema.verification },
    }),
    socialProviders: googleConfigured()
      ? { google: { clientId: process.env.GOOGLE_CLIENT_ID!, clientSecret: process.env.GOOGLE_CLIENT_SECRET!, prompt: "select_account" as const } }
      : {},
    session: {
      expiresIn: 60 * 60 * 24 * 30, // a month
      updateAge: 60 * 60 * 24, // refreshed once a day while in use
      // No cookie cache: every page asks the database, so a ban or a role change applies at once.
      cookieCache: { enabled: false },
    },
    databaseHooks: {
      user: {
        create: {
          before: async (user) => ({ data: { ...user, role: adminEmails().has(user.email.toLowerCase()) ? "admin" : "user" } }),
          after: async () => { await bump("signups"); },
        },
      },
    },
  } satisfies BetterAuthOptions;
}

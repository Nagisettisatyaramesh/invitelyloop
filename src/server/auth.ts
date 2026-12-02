import "server-only";
import { betterAuth } from "better-auth";
import { admin } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { authOptions } from "./auth-options";
import { getDb } from "./db";

// Google sign-in for hosts, and the admin plugin (roles, bans, ending sessions).
// nextCookies lets server actions set the session cookie; it must come last.
function create() {
  return betterAuth({ ...authOptions(), plugins: [admin(), nextCookies()] });
}

export type Auth = ReturnType<typeof create>;

// One instance per database binding (setting Better Auth up is not free; a warm worker reuses it).
const made = new WeakMap<object, Auth>();

export function getAuth(): Auth {
  const db = getDb();
  let auth = made.get(db);
  if (!auth) made.set(db, (auth = create()));
  return auth;
}

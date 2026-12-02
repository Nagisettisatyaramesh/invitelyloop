import "server-only";
import { betterAuth } from "better-auth";
import { admin } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { authOptions } from "./auth-options";

// Google sign-in for hosts, and the admin plugin (roles, bans, ending sessions).
// nextCookies lets server actions set the session cookie; it must come last.
function create() {
  return betterAuth({ ...authOptions(), plugins: [admin(), nextCookies()] });
}

export type Auth = ReturnType<typeof create>;
const globalAuth = globalThis as unknown as { inviteLoopAuth?: Auth };

export function getAuth(): Auth {
  return (globalAuth.inviteLoopAuth ??= create());
}

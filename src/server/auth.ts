import "server-only";
import { betterAuth } from "better-auth";
import { admin, emailOTP } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { authOptions } from "./auth-options";
import { getDb } from "./db";
import { sendSignInCode } from "./mail";

// Sign-in for hosts: Google, and a 6-digit code sent by email (emailOTP: a new account is made
// the first time). The admin plugin handles roles, bans and ending sessions. nextCookies lets
// server actions set the session cookie; it must come last.
function create() {
  return betterAuth({
    ...authOptions(),
    plugins: [
      admin(),
      emailOTP({
        otpLength: 6,
        expiresIn: 10 * 60, // seconds
        allowedAttempts: 5, // then the code stops working and a new one must be sent
        storeOTP: "hashed", // only a hash of the code is kept in the database
        async sendVerificationOTP({ email, otp }) {
          await sendSignInCode(email, otp);
        },
      }),
      nextCookies(),
    ],
  });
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

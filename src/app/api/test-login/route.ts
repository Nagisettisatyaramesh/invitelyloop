import { NextResponse, type NextRequest } from "next/server";
import { betterAuth } from "better-auth";
import { admin, testUtils } from "better-auth/plugins";
import { safeNext } from "@/lib/next-path";
import { eq } from "drizzle-orm";
import { authOptions } from "@/server/auth-options";
import { getDb, schema } from "@/server/db";
import { passcodeLoginEnabled } from "@/server/test-login";

// Signs in as any email without Google, two ways:
// - GET, for the end-to-end scripts: only when the server runs with E2E_LOGIN=on, and only on
//   localhost. GET /api/test-login?email=host@example.test[&admin=1][&next=/dashboard]
// - POST, for a hosted test deployment: only when the TEST_LOGIN_PASSCODE secret is set, and only
//   with that passcode in the form (never in the address). Remove the secret before real users.
// Everywhere else both answer 404.
const LOCAL_HOST = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;

const notFound = () => new NextResponse("Not found", { status: 404 });

// The same length and every character compared, so the time taken does not reveal the passcode.
function samePasscode(given: string, expected: string): boolean {
  const a = new TextEncoder().encode(given), b = new TextEncoder().encode(expected);
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a[i] ?? 0) ^ (b[i] ?? 0);
  return diff === 0;
}

async function signIn(request: NextRequest, rawEmail: string, makeAdmin: boolean, next: string | null) {
  const email = rawEmail.trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+$/.test(email) || email.length > 200) return new NextResponse("A valid email is required", { status: 400 });

  // A separate instance carrying the test helpers, so the real one never has them.
  const ctx = await betterAuth({ ...authOptions(), plugins: [admin(), testUtils()] }).$context;
  let user = (await ctx.internalAdapter.findUserByEmail(email))?.user as ({ id: string; banned?: boolean | null }) | undefined;
  if (!user) {
    user = await ctx.test.saveUser(ctx.test.createUser({ email, name: email.split("@")[0], emailVerified: true }));
    // The sign-up hook gives new accounts their role from ADMIN_EMAILS; the test helper skips it.
    if (makeAdmin) await getDb().update(schema.user).set({ role: "admin" }).where(eq(schema.user.id, user.id));
  }
  if (user.banned) return new NextResponse("This account is banned", { status: 403 });

  const { cookies } = await ctx.test.login({ userId: user.id });
  const response = NextResponse.redirect(new URL(safeNext(next), request.url), 303);
  for (const c of cookies) {
    response.cookies.set(c.name, c.value, { path: c.path, httpOnly: c.httpOnly, secure: c.secure, sameSite: c.sameSite?.toLowerCase() as "lax" | "strict" | "none" | undefined, expires: c.expires ? new Date(c.expires * (c.expires < 1e12 ? 1000 : 1)) : undefined });
  }
  return response;
}

// An existing account an admin made admin in the admin area (role "admin").
async function isAdminAccount(email: string): Promise<boolean> {
  const [row] = await getDb().select({ role: schema.user.role }).from(schema.user).where(eq(schema.user.email, email.trim().toLowerCase())).limit(1);
  return row?.role === "admin";
}

const adminEmails = () => new Set((process.env.ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean));

export async function GET(request: NextRequest) {
  if (process.env.E2E_LOGIN !== "on" || !LOCAL_HOST.test(request.headers.get("host") ?? "")) return notFound();
  const params = request.nextUrl.searchParams;
  const email = params.get("email") ?? "";
  return signIn(request, email, params.get("admin") === "1" || adminEmails().has(email.trim().toLowerCase()), params.get("next"));
}

export async function POST(request: NextRequest) {
  const form = await request.formData().catch(() => null);
  const email = String(form?.get("email") ?? "");
  const next = form?.get("next") ? String(form.get("next")) : null;
  const local = process.env.E2E_LOGIN === "on" && LOCAL_HOST.test(request.headers.get("host") ?? "");
  // From the admin sign-in (/admin/login): only admins may sign in there.
  const adminSignIn = form?.get("admin") === "1";
  const back = (error: string) => {
    const url = new URL(adminSignIn ? "/admin/login" : "/login", request.url);
    url.searchParams.set("error", error);
    if (next) url.searchParams.set("next", safeNext(next));
    return NextResponse.redirect(url, 303);
  };
  if (!local) {
    if (!passcodeLoginEnabled()) return notFound();
    // Spaces copied around the passcode by accident do not count.
    if (!samePasscode(String(form?.get("passcode") ?? "").trim(), process.env.TEST_LOGIN_PASSCODE!.trim())) return back("passcode");
  }
  const listed = adminEmails().has(email.trim().toLowerCase());
  if (adminSignIn && !listed && !(await isAdminAccount(email))) return back("not_admin");
  return signIn(request, email, listed, next);
}

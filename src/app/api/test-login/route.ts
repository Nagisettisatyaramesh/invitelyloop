import { NextResponse, type NextRequest } from "next/server";
import { betterAuth } from "better-auth";
import { admin, testUtils } from "better-auth/plugins";
import { safeNext } from "@/lib/next-path";
import { eq } from "drizzle-orm";
import { authOptions } from "@/server/auth-options";
import { getDb, schema } from "@/server/db";

// Signs in as any email without Google, for the end-to-end scripts. It exists only when the
// server runs with E2E_LOGIN=on, and answers only on localhost: everywhere else it is a 404.
// GET /api/test-login?email=host@example.test[&admin=1][&next=/dashboard]
const LOCAL_HOST = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;

export async function GET(request: NextRequest) {
  if (process.env.E2E_LOGIN !== "on" || !LOCAL_HOST.test(request.headers.get("host") ?? "")) {
    return new NextResponse("Not found", { status: 404 });
  }
  const params = request.nextUrl.searchParams;
  const email = (params.get("email") ?? "").trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+$/.test(email)) return new NextResponse("email= is required", { status: 400 });

  // A separate instance carrying the test helpers, so the real one never has them.
  const ctx = await betterAuth({ ...authOptions(), plugins: [admin(), testUtils()] }).$context;
  let user = (await ctx.internalAdapter.findUserByEmail(email))?.user as ({ id: string; banned?: boolean | null }) | undefined;
  if (!user) {
    user = await ctx.test.saveUser(ctx.test.createUser({ email, name: email.split("@")[0], emailVerified: true }));
    // The sign-up hook gives new accounts their role from ADMIN_EMAILS; a test admin is set here.
    if (params.get("admin") === "1") await getDb().update(schema.user).set({ role: "admin" }).where(eq(schema.user.id, user.id));
  }
  if (user.banned) return new NextResponse("This account is banned", { status: 403 });

  const { cookies } = await ctx.test.login({ userId: user.id });
  const response = NextResponse.redirect(new URL(safeNext(params.get("next")), request.url));
  for (const c of cookies) {
    response.cookies.set(c.name, c.value, { path: c.path, httpOnly: c.httpOnly, secure: c.secure, sameSite: c.sameSite?.toLowerCase() as "lax" | "strict" | "none" | undefined, expires: c.expires ? new Date(c.expires * (c.expires < 1e12 ? 1000 : 1)) : undefined });
  }
  return response;
}

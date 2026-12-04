import { NextResponse, type NextRequest } from "next/server";

// Better Auth's session cookie (with the __Secure- prefix on https). Only its presence is
// checked here; every page checks the session itself.
const hasSession = (req: NextRequest) =>
  Boolean(req.cookies.get("better-auth.session_token")?.value || req.cookies.get("__Secure-better-auth.session_token")?.value);

// A readable "signed in" marker for the public pages' header, which is built once and cannot
// ask the server. It mirrors the session cookie on every page request (so it goes when the
// session does) and holds nothing secret: only whether to show "Your invitations".
const SIGNED_IN_HINT = "il_signed_in";
function withHint(req: NextRequest, res: NextResponse) {
  const session = hasSession(req), hint = req.cookies.has(SIGNED_IN_HINT);
  if (session && !hint) res.cookies.set(SIGNED_IN_HINT, "1", { path: "/", sameSite: "lax", secure: req.nextUrl.protocol === "https:", maxAge: 60 * 60 * 24 * 30 });
  if (!session && hint) res.cookies.delete(SIGNED_IN_HINT);
  return res;
}

const ROOT = (process.env.NEXT_PUBLIC_ROOT_DOMAIN || "localhost:3000").toLowerCase();
const RESERVED = new Set(["www", "app", "api", "admin", "mail"]);

// Turns meera-arjun.ourdomain.com into a slug. Works for meera-arjun.localhost:3000 in dev too.
function slugFromHost(host: string): string | null {
  const h = host.toLowerCase();
  if (h === ROOT || h === `www.${ROOT}`) return null;
  if (!h.endsWith(`.${ROOT}`)) return null;
  const sub = h.slice(0, -(ROOT.length + 1));
  if (!sub || sub.includes(".") || RESERVED.has(sub)) return null;
  return sub;
}

export async function middleware(req: NextRequest) {
  const host = req.headers.get("host") || "";
  const slug = slugFromHost(host);
  const { pathname, search } = req.nextUrl;

  // A couple's subdomain: serve their invite. Static assets pass through.
  if (slug && !pathname.startsWith("/_next") && !pathname.startsWith("/api")) {
    const url = req.nextUrl.clone();
    url.pathname = `/s/${slug}${pathname === "/" ? "" : pathname}`;
    url.search = search;
    return NextResponse.rewrite(url);
  }

  // The dashboard and admin need a session. Without the cookie, go straight to sign-in (the
  // admin area has its own, /admin/login); with one, every page checks the session itself
  // (src/server/session.ts).
  const adminArea = pathname.startsWith("/admin") && !pathname.startsWith("/admin/login");
  if ((pathname.startsWith("/dashboard") || adminArea) && !hasSession(req)) {
    const url = req.nextUrl.clone();
    url.pathname = adminArea ? "/admin/login" : "/login";
    url.search = "";
    url.searchParams.set("next", pathname + search);
    return withHint(req, NextResponse.redirect(url));
  }
  return withHint(req, NextResponse.next());
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|mp3|ico)$).*)"],
};

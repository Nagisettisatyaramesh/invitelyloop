import { redirect } from "next/navigation";
import shared from "@/app/landing.module.css";
import styles from "@/app/app.module.css";
import { AppHeader } from "@/components/app/AppHeader";
import { safeNext } from "@/lib/next-path";
import { googleConfigured } from "@/server/auth-options";
import { currentUser } from "@/server/session";
import { GoogleButton } from "./GoogleButton";
import { localTestLoginEnabled, passcodeLoginEnabled } from "@/server/test-login";
import { emailSignInEnabled } from "@/server/mail";
import { EmailCodeSignIn } from "./EmailCodeSignIn";
import { switchAccount } from "./actions";

// Reads the database (and the visitor's session): rendered per request, never at build.
export const dynamic = "force-dynamic";

const ERRORS: Record<string, string> = {
  banned: "This account can no longer sign in. If you think this is a mistake, contact us.",
  access_denied: "Google sign-in was cancelled. Try again when you are ready.",
  passcode: "That test passcode is not right. Ask the team for the current one.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string; deleted?: string }> }) {
  const { next: rawNext, error, deleted } = await searchParams;
  const next = safeNext(rawNext);
  const user = await currentUser();
  // Signed in as a host but asking for the admin area: say so, and offer to switch accounts,
  // instead of sending them on to a page that answers "not found".
  if (user && next.startsWith("/admin") && !user.isAdmin) {
    return (
      <div className={shared.page}>
        <AppHeader user={user} />
        <main className={styles.signIn}>
          <div className={styles.signInCard}>
            <h1>Admin sign in</h1>
            <p>You are signed in as <strong>{user.email}</strong>, which is not an admin account.</p>
            <form action={switchAccount}>
              <input type="hidden" name="next" value={next} />
              <button type="submit" className={shared.primary}>Sign out and sign in as an admin</button>
            </form>
            <small>Admins are the emails listed in ADMIN_EMAILS.</small>
          </div>
        </main>
      </div>
    );
  }
  if (user) redirect(next);
  // Email + code is the sign-in. The passcode test sign-in is only a fallback for a deployment
  // that cannot send email yet; the localhost test sign-in stays for development.
  const emailCodes = emailSignInEnabled();
  const hosted = passcodeLoginEnabled() && !localTestLoginEnabled() && !emailCodes;
  const testLogin = localTestLoginEnabled() || hosted;
  const message = error ? ERRORS[error.toLowerCase()] ?? ERRORS[error.toLowerCase().includes("ban") ? "banned" : ""] ?? "Sign-in did not work. Please try again." : "";
  return (
    <div className={shared.page}>
      <AppHeader user={null} />
      <main className={styles.signIn}>
        <div className={styles.signInCard}>
          <h1>Sign in</h1>
          <p>Save your invitations, publish them at their own address, and come back to edit them any time.</p>
          {deleted && !message && <p className={styles.notice} role="status">Your account and its invitations were deleted.</p>}
          {message && <p className={styles.error} role="alert">{message}</p>}
          {emailCodes && <EmailCodeSignIn next={next} />}
          {googleConfigured() && <GoogleButton next={next} />}
          {!emailCodes && !googleConfigured() && !testLogin && (
            <p className={styles.error} role="alert">Sign-in is not set up on this server yet: add the SMTP settings (email codes) or GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.</p>
          )}
          <small>A new account is made the first time you sign in. We only use your name and email address.</small>
          {/* Test sign-in without Google: on this computer (E2E_LOGIN=on, localhost only), or on a
              hosted test deployment with the TEST_LOGIN_PASSCODE secret (see api/test-login). */}
          {testLogin && (
            <form method="post" action="/api/test-login" className="mt-6 grid gap-2 border-t pt-5" style={{ borderColor: "var(--line)" }}>
              <label htmlFor="test-email" className="text-sm font-medium">{hosted ? "Test sign-in (testing only)" : "Local test sign-in (no Google)"}</label>
              <input id="test-email" name="email" type="email" required autoComplete="email" placeholder="you@example.test" className="rounded-md border px-3 py-2" style={{ borderColor: "var(--line-2)" }} />
              {hosted && <>
                <label htmlFor="test-passcode" className="text-sm font-medium">Test passcode</label>
                <input id="test-passcode" name="passcode" type="password" required autoComplete="off" className="rounded-md border px-3 py-2" style={{ borderColor: "var(--line-2)" }} />
              </>}
              <input type="hidden" name="next" value={next} />
              <button type="submit" className={shared.secondary}>Sign in</button>
              <small>{hosted ? "For testers of this test site only. Emails in ADMIN_EMAILS become admins." : "Shown only on this computer while E2E_LOGIN=on. Emails in ADMIN_EMAILS become admins."}</small>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import shared from "@/app/landing.module.css";
import styles from "@/app/app.module.css";
import { AppHeader } from "@/components/app/AppHeader";
import { safeNext } from "@/lib/next-path";
import { currentUser } from "@/server/session";
import { emailSignInEnabled } from "@/server/mail";
import { localTestLoginEnabled, passcodeLoginEnabled } from "@/server/test-login";
import { EmailCodeSignIn } from "@/app/login/EmailCodeSignIn";

// The admin sign-in, separate from the hosts' sign-in at /login. Only admin emails (ADMIN_EMAILS,
// or accounts made admin) can sign in here. It works while a host is signed in in the same
// browser: signing in here switches the browser to the admin account.
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin sign in", robots: { index: false, follow: false } };

const ERRORS: Record<string, string> = {
  passcode: "That test passcode is not right.",
  not_admin: "That email is not an admin. Use an email listed in ADMIN_EMAILS.",
  banned: "This account can no longer sign in.",
};

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next: rawNext, error } = await searchParams;
  const next = safeNext(rawNext, "/admin");
  const user = await currentUser();
  if (user?.isAdmin) redirect(next);
  const emailCodes = emailSignInEnabled();
  const local = localTestLoginEnabled();
  const passcode = !emailCodes && passcodeLoginEnabled() && !local;
  const message = error ? ERRORS[error] ?? "Sign-in did not work. Please try again." : "";
  return (
    <div className={shared.page}>
      <AppHeader user={user} />
      <main className={styles.signIn}>
        <div className={styles.signInCard}>
          <h1>Admin sign in</h1>
          <p>For Invite Loop administrators. Hosts sign in on the <a href="/login" className="underline underline-offset-4">regular sign-in page</a>.</p>
          {user && <p className={styles.notice} role="status">You are signed in as {user.email} (not an admin). Signing in here switches this browser to the admin account.</p>}
          {message && <p className={styles.error} role="alert">{message}</p>}
          {emailCodes && <EmailCodeSignIn next={next} adminOnly />}
          {(passcode || local) && (
            <form method="post" action="/api/test-login" className="grid gap-2">
              <input type="hidden" name="admin" value="1" />
              <input type="hidden" name="next" value={next} />
              <label htmlFor="admin-email" className="text-sm font-medium">Admin email</label>
              <input id="admin-email" name="email" type="email" required autoComplete="email" placeholder="admin@example.com" className="rounded-md border px-3 py-2" style={{ borderColor: "var(--line-2)" }} />
              {passcode && <>
                <label htmlFor="admin-passcode" className="text-sm font-medium">Test passcode</label>
                <input id="admin-passcode" name="passcode" type="password" required autoComplete="off" className="rounded-md border px-3 py-2" style={{ borderColor: "var(--line-2)" }} />
              </>}
              <button type="submit" className={shared.primary}>Sign in as admin</button>
              {!emailCodes && <small>{local ? "Local test sign-in (this computer only)." : "Test sign-in until email codes are set up."}</small>}
            </form>
          )}
          {!emailCodes && !passcode && !local && <p className={styles.error} role="alert">Admin sign-in is not set up on this server yet.</p>}
        </div>
      </main>
    </div>
  );
}

import { redirect } from "next/navigation";
import shared from "@/app/landing.module.css";
import styles from "@/app/app.module.css";
import { AppHeader } from "@/components/app/AppHeader";
import { safeNext } from "@/lib/next-path";
import { googleConfigured } from "@/server/auth-options";
import { currentUser } from "@/server/session";
import { GoogleButton } from "./GoogleButton";

// Reads the database (and the visitor's session): rendered per request, never at build.
export const dynamic = "force-dynamic";

const ERRORS: Record<string, string> = {
  banned: "This account can no longer sign in. If you think this is a mistake, contact us.",
  access_denied: "Google sign-in was cancelled. Try again when you are ready.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string; deleted?: string }> }) {
  const { next: rawNext, error, deleted } = await searchParams;
  const next = safeNext(rawNext);
  if (await currentUser()) redirect(next);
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
          {googleConfigured()
            ? <GoogleButton next={next} />
            : <p className={styles.error} role="alert">Google sign-in is not set up on this server yet (GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET).</p>}
          <small>A new account is made the first time you sign in. We only use your name and email address.</small>
          {/* Local development only: the end-to-end test sign-in (E2E_LOGIN=on, answers on localhost only). */}
          {process.env.E2E_LOGIN === "on" && process.env.NODE_ENV === "development" && (
            <form method="get" action="/api/test-login" className="mt-6 grid gap-2 border-t pt-5" style={{ borderColor: "var(--line)" }}>
              <label htmlFor="test-email" className="text-sm font-medium">Local test sign-in (no Google)</label>
              <input id="test-email" name="email" type="email" required placeholder="you@example.test" className="rounded-md border px-3 py-2" style={{ borderColor: "var(--line-2)" }} />
              <input type="hidden" name="next" value={next} />
              <button type="submit" className={shared.secondary}>Sign in locally</button>
              <small>Shown only on this computer while E2E_LOGIN=on. Emails in ADMIN_EMAILS become admins.</small>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}

import Link from "@/components/Link";
import shared from "@/app/landing.module.css";
import styles from "@/app/app.module.css";
import { signOut } from "@/app/dashboard/actions";
import type { SignedIn } from "@/server/session";

// The header of the signed-in area: the wordmark, where to go, who is signed in.
export function AppHeader({ user, active }: { user: SignedIn | null; active?: "dashboard" | "admin" }) {
  return (
    <header className={styles.header}>
      <div className={`${shared.shell} ${styles.headerInner}`}>
        <Link href="/" className={shared.brand}>
          <span>
            Invite L
            <img className={shared.brandMark} src="/brand/invite-loop-infinity.svg" width={44} height={28} alt="oo" />
            p
          </span>
        </Link>
        {user && (
          <nav className={styles.headerNav} aria-label="Account">
            <Link href="/dashboard" aria-current={active === "dashboard" ? "page" : undefined}>Invitations</Link>
            {user.isAdmin && <Link href="/admin" aria-current={active === "admin" ? "page" : undefined}>Admin</Link>}
            <span className={styles.email} title={user.email}>{user.email}</span>
            <form action={signOut}>
              <button type="submit" aria-label={`Sign out ${user.email}`}>Sign out</button>
            </form>
          </nav>
        )}
      </div>
    </header>
  );
}

import Link from "@/components/Link";
import shared from "@/app/landing.module.css";
import styles from "@/app/app.module.css";

export default function InvitationNotAvailable() {
  return (
    <div className={shared.page} style={{ minHeight: "100dvh" }}>
      <main className={styles.signIn} style={{ minHeight: "100dvh" }}>
        <div className={styles.signInCard} style={{ textAlign: "center" }}>
          <h1>This invitation isn’t available</h1>
          <p>The link may have a typo, or the hosts may have taken the invitation down. If someone sent it to you, ask them for the link again.</p>
          <Link href="/" className={shared.secondary}>Go to the home page</Link>
        </div>
      </main>
    </div>
  );
}

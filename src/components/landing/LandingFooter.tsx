import Link from "@/components/Link";
import { ArrowUp } from "lucide-react";
import styles from "@/app/landing.module.css";

// Section links point at the home page, so they work from every page that shows the footer.
const columns: { title: string; links: [string, string][] }[] = [
  {
    title: "Templates",
    links: [
      ["Weddings", "/templates?type=wedding"],
      ["Birthdays", "/templates?type=birthday"],
      ["Corporate events", "/templates?type=corporate"],
      ["Other celebrations", "/templates?type=celebration"],
      ["All templates", "/templates"],
    ],
  },
  {
    title: "Product",
    links: [
      ["How it works", "/#how"],
      ["Openings", "/#openings"],
      ["Features", "/#features"],
      ["Pricing", "/#pricing"],
      ["FAQ", "/#faq"],
      ["Sign in", "/login"],
    ],
  },
];

export function LandingFooter() {
  const contact = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
  return (
    <footer className={styles.footer}>
      <div className={`${styles.shell} ${styles.footerInner}`}>
        <div className={styles.footerIntro}>
          <Link href="/" className={styles.footerWordmark}>
            <span>Invite L<span className={styles.footerLoop} role="img" aria-label="oo" />p</span>
          </Link>
          <p>Beautiful invitations. One simple link.</p>
          {contact && <a className={styles.footerContact} href={`mailto:${contact}`}>{contact}</a>}
        </div>
        {columns.map(({ title, links }) => (
          <nav key={title} className={styles.footerLinks} aria-label={`Footer ${title.toLowerCase()}`}>
            <h2>{title}</h2>
            {links.map(([label, href]) => (
              <Link key={href} href={href}>{label}</Link>
            ))}
          </nav>
        ))}
        <div className={styles.footerBottom}>
          <div className={styles.footerUtilities}>
            <p>© {new Date().getUTCFullYear()} Invite Loop</p>
            <nav aria-label="Legal">
              <Link href="/privacy">Privacy</Link>
              <Link href="/terms">Terms</Link>
            </nav>
          </div>
          <a href="#" className={styles.footerTop}>Back to top <span><ArrowUp size={16} aria-hidden="true" /></span></a>
          <p className={styles.footerCredit}>Animated <a href="https://googlefonts.github.io/noto-emoji-animation/" target="_blank" rel="noopener noreferrer">Noto Emoji</a> by Google · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a></p>
        </div>
      </div>
    </footer>
  );
}

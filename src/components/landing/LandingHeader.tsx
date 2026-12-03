"use client";

import { useEffect, useRef, useState } from "react";
import Link from "@/components/Link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import styles from "@/app/landing.module.css";

const links = [["Templates", "#templates"], ["How it works", "#how"], ["Openings", "#openings"], ["Features", "#features"], ["FAQ", "#faq"]];

export function LandingHeader({ createHref, activePage }: { createHref: string; activePage?: "templates" }) {
  const [open, setOpen] = useState(false);
  // Section links point at the home page from every other page.
  const onHome = usePathname() === "/";
  const [scrolled, setScrolled] = useState(false);
  const [section, setSection] = useState<string>();
  // Signed-in hosts get their invitations instead of "Sign in" (the cookie is set by
  // src/middleware.ts). Read after the first paint, as the page itself is the same for everyone.
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => setSignedIn(/(?:^|; )il_signed_in=1/.test(document.cookie)), []);
  const account = signedIn ? { href: "/dashboard", label: "Your invitations" } : { href: "/login", label: "Sign in" };
  const header = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const navigation = useRef<HTMLElement>(null);

  useEffect(() => {
    const update = () => {
      setScrolled(window.scrollY > 8);
      if (!onHome) return;
      const threshold = (header.current?.offsetHeight ?? 68) + 32;
      const visible = links.findLast(([, anchor]) => {
        const target = document.getElementById(anchor.slice(1));
        return target && target.getBoundingClientRect().top <= threshold;
      });
      setSection(visible?.[1]);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [onHome]);

  useEffect(() => {
    if (open) navigation.current?.querySelector("a")?.focus();
  }, [open]);

  return (
    <>
    {/* The pages' own fonts, fetched with the HTML: without these the first paint uses a fallback
        and the heading reflows when they arrive, shifting the page. */}
    <link rel="preload" href="/landing/geist-latin.woff2" as="font" type="font/woff2" crossOrigin="" />
    <link rel="preload" href="/fonts/schola-regular.woff" as="font" type="font/woff" crossOrigin="" />
    <link rel="preload" href="/fonts/schola-italic.woff" as="font" type="font/woff" crossOrigin="" />
    <header ref={header} className={styles.header} data-scrolled={scrolled} onKeyDown={event => {
      if (event.key === "Escape" && open) {
        setOpen(false);
        trigger.current?.focus();
      }
    }}>
      <div className={`${styles.shell} ${styles.headerInner}`}>
        <Link href="/" className={styles.brand}>
          <span>
            Invite L
            <img className={styles.brandMark} src="/brand/invite-loop-infinity.svg" width={44} height={28} alt="oo" />
            p
          </span>
        </Link>
        <nav ref={navigation} id="landing-navigation" className={styles.nav} data-open={open} aria-label="Main navigation">
          {links.map(([label, anchor]) => {
            const current = activePage === "templates" && anchor === "#templates";
            const href = current ? "/templates" : onHome ? anchor : `/${anchor}`;
            return <a key={anchor} href={href} aria-current={current ? "page" : onHome && section === anchor ? "location" : undefined} onClick={() => setOpen(false)}>{label}</a>;
          })}
          {/* On phones the bar has no room for it: it is the menu's last item instead. */}
          <Link href={account.href} className={styles.navSignIn} onClick={() => setOpen(false)}>{account.label}</Link>
        </nav>
        <div className={styles.headerEnd}>
          <Link href={account.href} className={styles.headerSignIn}>{account.label}</Link>
          <Link href={createHref} className={`${styles.primary} ${styles.headerCta}`}>{createHref === "/templates" ? "Browse templates" : "Create an invitation"}</Link>
        </div>
        <button ref={trigger} type="button" className={styles.menu} aria-expanded={open} aria-controls="landing-navigation"
          aria-label={open ? "Close navigation" : "Open navigation"} onClick={() => setOpen(value => !value)}>
          {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>
      </div>
    </header>
    </>
  );
}

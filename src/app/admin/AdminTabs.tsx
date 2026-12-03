"use client";
import Link from "@/components/Link";
import { usePathname } from "next/navigation";
import styles from "@/app/app.module.css";

const TABS = [["/admin", "Overview"], ["/admin/hosts", "Hosts"], ["/admin/invites", "Invitations"], ["/admin/templates", "Templates"], ["/admin/log", "Activity"]] as const;

export function AdminTabs() {
  const path = usePathname();
  return (
    <nav className={styles.tabs} aria-label="Admin sections">
      {TABS.map(([href, label]) => {
        const current = href === "/admin" ? path === href : path.startsWith(href);
        return <Link key={href} href={href} aria-current={current ? "page" : undefined}>{label}</Link>;
      })}
    </nav>
  );
}

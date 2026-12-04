import type { Metadata } from "next";
import shared from "@/app/landing.module.css";
import styles from "@/app/app.module.css";
import { AppHeader } from "@/components/app/AppHeader";
import { requireAdmin } from "@/server/session";
import { AdminTabs } from "@/app/admin/AdminTabs";

// Reads the database (and the visitor's session): rendered per request, never at build.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Admin" }, robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin("/admin");
  return (
    <div className={shared.page} style={{ minHeight: "100dvh" }}>
      <AppHeader user={user} active="admin" />
      <main className={`${shared.shell} ${styles.main}`}>
        <AdminTabs />
        {children}
      </main>
    </div>
  );
}

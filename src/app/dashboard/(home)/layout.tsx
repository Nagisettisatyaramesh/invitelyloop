import type { Metadata } from "next";
import shared from "@/app/landing.module.css";
import { AppHeader } from "@/components/app/AppHeader";
import { requireUser } from "@/server/session";

// Reads the database (and the visitor's session): rendered per request, never at build.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Your invitations", robots: { index: false, follow: false } };

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("/dashboard");
  return (
    <div className={shared.page} style={{ minHeight: "100dvh" }}>
      <AppHeader user={user} active="dashboard" />
      {children}
    </div>
  );
}

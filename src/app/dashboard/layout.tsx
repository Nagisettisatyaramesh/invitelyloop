import Link from "next/link";
import { redirect } from "next/navigation";

import { currentUser } from "@/lib/backend/server";
import { signOut } from "./actions";
import { BRAND } from "@/lib/brand";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  if (!user) redirect("/login");
  const app = BRAND;
  return (
    <div className="min-h-screen">
      <header className="border-b bg-white" style={{ borderColor: "var(--line)" }}>
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-8">
          <Link href="/dashboard" className="inline-flex min-h-11 items-center text-sm font-medium uppercase tracking-[0.3em]">
            {app}
          </Link>
          <div className="flex min-w-0 items-center gap-3 text-sm sm:gap-4">
            {user.isAdmin && (
              <Link href="/admin/templates" className="inline-flex min-h-11 items-center whitespace-nowrap underline-offset-4 hover:underline">
                <span className="sm:hidden">Templates</span>
                <span className="hidden sm:inline">Template admin</span>
              </Link>
            )}
            {/* On phones the address is left out; Sign out says who is signed in via its label. */}
            <span className="hidden truncate md:inline" style={{ color: "var(--ink-2)", maxWidth: 260 }}>{user.email}</span>
            <form action={signOut}>
              <button type="submit" className="btn-secondary whitespace-nowrap" aria-label={`Sign out ${user.email}`}>
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      {children}
    </div>
  );
}

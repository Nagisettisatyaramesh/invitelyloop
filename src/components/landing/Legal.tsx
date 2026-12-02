import type { ReactNode } from "react";
import { LandingHeader } from "./LandingHeader";
import { LandingFooter } from "./LandingFooter";
import landing from "@/app/landing.module.css";
import { FEATURES } from "@/lib/features";

// Shared frame for the plain-language legal pages.
export function Legal({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  // The site's own header and heading font, so these pages match the landing page.
  return (
    <div className={landing.page}>
      <LandingHeader createHref={FEATURES.accounts ? "/dashboard/new" : "/templates/jaipur-haveli/customize"} />
      <main className="mx-auto max-w-[720px] px-5 py-16 md:py-20">
        <h1 className="mt-3 text-[clamp(2.2rem,6vw,3.2rem)] leading-[1.1]" style={{ fontFamily: "var(--editorial)" }}>{title}</h1>
        <p className="mt-3 text-sm" style={{ color: "var(--ink-3)" }}>Last updated {updated}</p>
        <div className="mt-10 grid gap-8 text-[17px] leading-[1.75]" style={{ color: "var(--ink-2)" }}>{children}</div>
      </main>
      <LandingFooter />
    </div>
  );
}

export function H({ children }: { children: ReactNode }) {
  return <h2 className="text-[26px] leading-tight" style={{ color: "var(--ink)", fontFamily: "var(--editorial)" }}>{children}</h2>;
}

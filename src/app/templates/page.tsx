import type { Metadata } from "next";
import Link from "next/link";
import { LandingHeader } from "@/components/landing/LandingHeader";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { TemplateThumb } from "@/components/landing/TemplateThumb";
import shared from "../landing.module.css";
import { PUBLIC_TEMPLATES } from "./catalog";
import { CatalogGallery } from "./CatalogGallery";
import { connection } from "next/server";
import styles from "./templates.module.css";
import { FEATURES } from "@/lib/features";

export const metadata: Metadata = {
  title: "Invitation templates | Invitely",
  description: "Browse live invitation designs for weddings, birthdays, and other celebrations. Find a template and make it yours.",
};

export default async function Templates() {
  await connection();

  return (
    <div className={shared.page}>
      <LandingHeader createHref={FEATURES.accounts ? "/dashboard/new" : "/templates/jaipur-haveli/customize"} activePage="templates" />
      <main className={`${shared.shell} ${styles.catalog}`}>
        <div className={styles.intro}>
          <h1>Find your <em>invitation.</em></h1>
          <p>Illustrated invitations for weddings and celebrations.</p>
        </div>

        <CatalogGallery artwork={PUBLIC_TEMPLATES.map(template => ({
          key: template.key,
          thumbnail: <TemplateThumb t={template} />,
        }))} />

        {/* Starting from a blank page needs a host account (the backend). */}
        {FEATURES.accounts && <div className={styles.closing}>
          <div><h2>Prefer a blank page?</h2><p>Choose your own colors, fonts, and wording.</p></div>
          <Link href="/dashboard/new" className={shared.secondary}>Start from scratch</Link>
        </div>}
      </main>
      <LandingFooter />
    </div>
  );
}

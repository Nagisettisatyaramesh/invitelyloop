import type { Metadata } from "next";
import { LandingHeader } from "@/components/landing/LandingHeader";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { TemplateThumb } from "@/components/landing/TemplateThumb";
import shared from "../landing.module.css";
import { publicTemplates } from "@/server/catalog";
import { CatalogGallery } from "./CatalogGallery";
import { connection } from "next/server";
import styles from "./templates.module.css";
import { TEMPLATES } from "@/lib/templates";

const BUILT_IN_KEYS = new Set(TEMPLATES.map(template => template.key));

// Rendered per request, so the admin's hide, feature and order switches show at once.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Invitation templates",
  description: "Browse live invitation designs for weddings, birthdays, and other celebrations. Find a template and make it yours.",
};

export default async function Templates() {
  await connection();

  return (
    <div className={shared.page}>
      <LandingHeader createHref="/templates" activePage="templates" />
      <main className={`${shared.shell} ${styles.catalog}`}>
        <div className={styles.intro}>
          <h1>Find your <em>invitation.</em></h1>
          <p>Illustrated invitations for weddings and celebrations.</p>
        </div>

        <CatalogGallery artwork={(await publicTemplates()).map((template, index) => ({
          design: BUILT_IN_KEYS.has(template.key) ? template.key : template,
          thumbnail: <TemplateThumb t={template} priority={index < 2} />,
        }))} />

      </main>
      <LandingFooter />
    </div>
  );
}

import type { Metadata } from "next";
import { LandingHeader } from "@/components/landing/LandingHeader";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { TemplateThumb } from "@/components/landing/TemplateThumb";
import shared from "../landing.module.css";
import { publicTemplates } from "@/server/catalog";
import { CatalogGallery } from "./CatalogGallery";
import { connection } from "next/server";
import styles from "./templates.module.css";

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

        <CatalogGallery artwork={(await publicTemplates()).map(template => ({
          template,
          thumbnail: <TemplateThumb t={template} />,
        }))} />

      </main>
      <LandingFooter />
    </div>
  );
}

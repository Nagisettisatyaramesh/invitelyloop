import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { templateByKey } from "@/lib/templates";
import styles from "@/app/landing.module.css";
import { CustomizeLink, customizeItem } from "./CustomizeLink";
import { TemplateThumb } from "./TemplateThumb";

const designs = [
  { key: "telugu-mandapam", label: "Telugu wedding" },
  { key: "jasmine-courtyard", label: "Pellikuthuru" },
  { key: "indigo-brass", label: "Reception" },
  { key: "kondapalli-cradle", label: "Naming ceremony" },
  { key: "birthday", label: "First birthday" },
];

export function InvitationCollection() {
  return (
    <ul className={styles.designGrid}>
      {designs.map(({ key, label }, index) => {
        const template = templateByKey(key);
        if (!template) return null;
        return (
          <li key={key} data-reveal className={customizeItem}>
            <Link href={`/templates/${key}`} className={styles.design} aria-label={`Preview ${label.toLowerCase()} template: ${template.name}`}>
              <div className={styles.designArt} aria-hidden="true">
                <TemplateThumb t={template} sizes={index === 0 ? "(max-width: 700px) 100vw, 560px" : "(max-width: 700px) 50vw, 280px"} />
                <span className={styles.designPill}>Live preview <ArrowUpRight size={13} /></span>
              </div>
              <span className={styles.designLabel}>{template.name}<span>{label}</span></span>
            </Link>
            <CustomizeLink templateKey={key} name={template.name} />
          </li>
        );
      })}
    </ul>
  );
}

import type { Metadata } from "next";
import Link from "@/components/Link";
import { Plus } from "lucide-react";
import styles from "@/app/app.module.css";
import { ActionButton } from "@/components/app/ActionButton";
import { fullCatalog } from "@/server/catalog";
import { requireAdmin } from "@/server/session";
import { moveTemplate, setFeatured, setTemplateStatus } from "@/app/admin/actions";

export const metadata: Metadata = { title: "Templates" };

// Every design in gallery order, with its switches. Built-in designs can be hidden, featured
// and moved; designs made here also start as drafts and can be edited or deleted.
export default async function AdminTemplates() {
  await requireAdmin("/admin/templates");
  const entries = await fullCatalog();
  const live = entries.filter((e) => e.status === "live").length;
  return (
    <>
      <div className={styles.titleRow} style={{ marginBottom: 18 }}>
        <p className={styles.muted}>{live} of {entries.length} designs in the gallery. Featured ones come first.</p>
        <Link href="/admin/templates/editor" className={styles.button} data-kind="primary"><Plus size={15} aria-hidden="true" /> New design</Link>
      </div>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead><tr><th>#</th><th>Design</th><th>Status</th><th>Gallery</th><th>Order</th></tr></thead>
          <tbody>
            {entries.map(({ template, builtIn, status, featured, baseKey }, i) => (
              <tr key={template.key}>
                <td className={styles.muted}>{i + 1}</td>
                <td>
                  <strong>{template.name}</strong> {featured && <span className={styles.badge} data-tone="good">Featured</span>}
                  <br /><span className={styles.muted}>{template.caption} · {builtIn ? "built in" : `made here${baseKey ? ` from ${baseKey}` : ""}`}</span>
                </td>
                <td>
                  {status === "live" ? <span className={styles.badge} data-tone="good">Live</span> : status === "hidden" ? <span className={styles.badge} data-tone="bad">Hidden</span> : <span className={styles.badge}>Draft</span>}
                </td>
                <td className={styles.actions}>
                  {status === "live"
                    ? <ActionButton action={setTemplateStatus.bind(null, template.key, "hidden")} label="Hide" />
                    : <ActionButton action={setTemplateStatus.bind(null, template.key, "live")} label={status === "draft" ? "Go live" : "Show"} kind="primary" />}
                  <ActionButton action={setFeatured.bind(null, template.key, !featured)} label={featured ? "Unfeature" : "Feature"} />
                  {status === "live" && <a className={styles.button} href={`/templates/${template.key}`} target="_blank" rel="noopener">View</a>}
                  {!builtIn && <Link className={styles.button} href={`/admin/templates/editor?key=${encodeURIComponent(template.key)}`}>Edit</Link>}
                </td>
                <td className={styles.actions}>
                  <ActionButton action={moveTemplate.bind(null, template.key, -1)} label="Up" />
                  <ActionButton action={moveTemplate.bind(null, template.key, 1)} label="Down" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

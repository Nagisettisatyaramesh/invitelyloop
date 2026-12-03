import Link from "@/components/Link";
import { Plus } from "lucide-react";
import shared from "@/app/landing.module.css";
import styles from "@/app/app.module.css";
import { InviteArt } from "@/components/app/InviteArt";
import { displayTitle } from "@/lib/themes";
import { normalizeConfig } from "@/lib/invite-config";
import { shortDate } from "@/lib/format";
import type { EventType } from "@/lib/types";
import { listInvites } from "@/server/invites";
import { catalogTemplate } from "@/server/catalog";
import { requireUser } from "@/server/session";
import { InviteActions } from "./InviteActions";
import { DeleteAccount } from "./DeleteAccount";

export default async function Dashboard() {
  const user = await requireUser("/dashboard");
  const rows = await listInvites(user.id);
  const designs = await Promise.all(rows.map((row) => catalogTemplate(row.templateKey, { drafts: true })));
  return (
    <main className={`${shared.shell} ${styles.main}`}>
      <div className={styles.titleRow}>
        <div>
          <h1 className={styles.title}>Your <em>invitations</em></h1>
          <p className={styles.lede}>Edit, publish and share them. Each one has its own address.</p>
        </div>
        <Link href="/templates" className={shared.primary}><Plus size={17} aria-hidden="true" style={{ marginRight: 6 }} /> New invitation</Link>
      </div>
      {rows.length === 0 ? (
        <div className={styles.empty}>
          <h2>Nothing here yet</h2>
          <p>Pick a design, put in your names and date, and save it. It stays here for you to finish and publish.</p>
          <Link href="/templates" className={shared.primary}>Choose a design</Link>
        </div>
      ) : (
        <ul className={styles.grid}>
          {rows.map((row, i) => {
            const design = designs[i];
            const config = normalizeConfig(row.config, row.eventType as EventType);
            const title = displayTitle(config) || "Untitled invitation";
            const state = row.takenDown ? "down" : row.published ? "live" : "draft";
            return (
              <li key={row.id} className={styles.card}>
                <Link href={`/dashboard/${row.id}`} className={styles.cardArt} aria-label={`Edit ${title}`}>
                  {design && <InviteArt template={design} config={config} />}
                  <span className={styles.status} data-state={state}>{state === "down" ? "Taken down" : state === "live" ? "Live" : "Draft"}</span>
                </Link>
                <div className={styles.cardBody}>
                  <h2 className={styles.cardTitle}>{title}</h2>
                  <p className={styles.cardMeta}>{shortDate(config.event.dateTime, config.event.timezone) || "No date yet"}</p>
                  <p className={styles.cardLink}>/s/{row.slug}</p>
                </div>
                <InviteActions id={row.id} slug={row.slug} title={title} published={row.published} takenDown={row.takenDown} />
              </li>
            );
          })}
        </ul>
      )}
      <DeleteAccount email={user.email} invitations={rows.length} />
    </main>
  );
}

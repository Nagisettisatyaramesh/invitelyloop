"use client";
import Link from "@/components/Link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import styles from "@/app/app.module.css";
import { deleteInvite, duplicateInvite, setPublished } from "../actions";

// A card's buttons: edit, publish or unpublish, share, copy, delete (asked twice).
export function InviteActions({ id, slug, title, published, takenDown }: { id: string; slug: string; title: string; published: boolean; takenDown: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(location.origin), []);
  const link = () => `${origin || location.origin}/s/${slug}`;

  const run = (action: () => Promise<{ error?: string; needsPayment?: boolean }>) => start(async () => {
    setError("");
    const result = await action();
    // Publishing an invitation that is not paid for yet goes to checkout.
    if (result.needsPayment) { router.push(`/pay/${id}`); return; }
    if (result.error) setError(result.error);
    router.refresh();
  });

  async function copy() {
    try {
      await navigator.clipboard.writeText(link());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch { setError(`Copy this link: ${link()}`); }
  }

  return (
    <div className={styles.cardActions}>
      <div className={styles.cardButtons}>
        <Link href={`/dashboard/${id}`} className={styles.button} data-kind="primary">Edit</Link>
        {!takenDown && (
          <button type="button" className={styles.button} disabled={pending} onClick={() => run(() => setPublished(id, !published))}>
            {published ? "Unpublish" : "Publish"}
          </button>
        )}
        {published && !takenDown && <>
          <button type="button" className={styles.button} onClick={copy}>{copied ? "Copied" : "Copy link"}</button>
          <a className={styles.button} href={`https://wa.me/?text=${encodeURIComponent(`You’re invited to ${title}.\n${origin}/s/${slug}`)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
        </>}
      </div>
      <div className={styles.cardMore}>
        <a href={`/s/${slug}`} target="_blank" rel="noopener">{published && !takenDown ? "Open" : "Preview"}</a>
        <button type="button" disabled={pending} onClick={() => run(() => duplicateInvite(id))}>Duplicate</button>
        {confirming ? <>
          <button type="button" data-kind="danger" disabled={pending} onClick={() => run(() => deleteInvite(id))}>Delete for good</button>
          <button type="button" onClick={() => setConfirming(false)}>Keep it</button>
        </> : <button type="button" data-kind="danger" onClick={() => setConfirming(true)}>Delete</button>}
      </div>
      {takenDown && <p role="note" style={{ color: "#8e2f23", fontSize: ".84rem" }}>Taken down by Invite Loop: guests cannot open it.</p>}
      {error && <p role="alert" style={{ color: "#7c2a1d", fontSize: ".85rem" }}>{error}</p>}
    </div>
  );
}

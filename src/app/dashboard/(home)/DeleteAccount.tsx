"use client";
import { useState, useTransition } from "react";
import styles from "@/app/app.module.css";
import { deleteMyAccount } from "../actions";

// The host deletes their own account and everything in it (asked twice).
export function DeleteAccount({ email, invitations }: { email: string; invitations: number }) {
  const [confirming, setConfirming] = useState(false);
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const what = invitations === 0 ? "your account" : `your account and your ${invitations === 1 ? "invitation" : `${invitations} invitations`}`;
  return (
    <section className={styles.account} aria-labelledby="account-heading">
      <h2 id="account-heading">Your account</h2>
      <p>Signed in as {email}.</p>
      {confirming ? (
        <div className={styles.accountConfirm}>
          <p>This deletes {what} for good.{invitations > 0 ? " Links you have shared stop working." : ""} It cannot be undone.</p>
          <div className={styles.cardMore}>
            <button type="button" data-kind="danger" disabled={pending} onClick={() => start(async () => {
              setError("");
              const result = await deleteMyAccount();
              if (result?.error) setError(result.error);
            })}>{pending ? "Deleting…" : "Delete my account for good"}</button>
            <button type="button" disabled={pending} onClick={() => setConfirming(false)}>Keep it</button>
          </div>
        </div>
      ) : (
        <div className={styles.cardMore}>
          <button type="button" data-kind="danger" onClick={() => setConfirming(true)}>Delete my account</button>
        </div>
      )}
      {error && <p role="alert" style={{ color: "#7c2a1d", fontSize: ".85rem" }}>{error}</p>}
    </section>
  );
}

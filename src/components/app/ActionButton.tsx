"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import styles from "@/app/app.module.css";

// A button that runs a server action (already bound to its target), shows its error, and
// reloads the page's data. With `confirm`, the first press asks; the second does it.
export function ActionButton({ action, label, confirm, kind }: {
  action: () => Promise<{ error?: string }>;
  label: string;
  confirm?: string;
  kind?: "primary" | "danger";
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState("");
  const run = () => start(async () => {
    setError("");
    const result = await action().catch(() => ({ error: "That did not work. Reload and try again." }));
    setAsking(false);
    if (result.error) setError(result.error);
    router.refresh();
  });
  return (
    <span style={{ display: "inline-flex", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
      {asking ? <>
        <button type="button" className={styles.button} data-kind="danger" disabled={pending} onClick={run}>{confirm}</button>
        <button type="button" className={styles.button} disabled={pending} onClick={() => setAsking(false)}>Cancel</button>
      </> : (
        <button type="button" className={styles.button} data-kind={kind} disabled={pending} onClick={() => (confirm ? setAsking(true) : run())}>{label}</button>
      )}
      {error && <span role="alert" style={{ color: "#7c2a1d", fontSize: ".8rem" }}>{error}</span>}
    </span>
  );
}

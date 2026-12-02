"use client";
import { useState } from "react";
import shared from "@/app/landing.module.css";
import { authClient } from "@/lib/auth-client";

export function GoogleButton({ next }: { next: string }) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  async function signIn() {
    setBusy(true);
    setFailed(false);
    // Google sends the visitor back to `next`; a failure comes back here with ?error=.
    const { error } = await authClient.signIn.social({ provider: "google", callbackURL: next, errorCallbackURL: `/login?next=${encodeURIComponent(next)}` }).catch(() => ({ error: true }));
    if (error) { setBusy(false); setFailed(true); }
  }
  return (
    <>
      <button type="button" className={shared.primary} onClick={signIn} disabled={busy} aria-busy={busy}>
        {busy ? "Opening Google…" : "Continue with Google"}
      </button>
      {failed && <p role="alert" style={{ color: "#7c2a1d", fontSize: ".9rem" }}>Could not reach Google. Check your connection and try again.</p>}
    </>
  );
}

"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { backendFetch } from "@/lib/backend/client";
import { safeNext } from "@/lib/next-path";
import { BRAND } from "@/lib/brand";

// Passwordless sign-in: the backend emails a link that signs you in. In development the
// link is printed to the backend's log instead.

const NEXT_KEY = "invitely:next";

function LoginForm() {
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState(params.get("error") === "link" ? "That sign-in link has expired or was already used. Ask for a new one below." : "");
  const [wait, setWait] = useState(0); // seconds until another link can be requested
  const app = BRAND;

  useEffect(() => {
    if (wait <= 0) return;
    const t = window.setTimeout(() => setWait((w) => w - 1), 1000);
    return () => window.clearTimeout(t);
  }, [wait]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (busy || wait > 0) return;
    setBusy(true);
    setError("");
    // The link only carries a token, so remember where to go after signing in.
    sessionStorage.setItem(NEXT_KEY, next);
    const res = await backendFetch("/api/v1/auth/magic-link", { method: "POST", body: JSON.stringify({ email: email.trim() }) }).catch(() => null);
    setBusy(false);
    if (!res) return setError("The server is not reachable. Please try again.");
    if (res.status === 429) return setError("Too many attempts. Please wait a minute and try again.");
    if (!res.ok) {
      const json = await res.json().catch(() => null);
      return setError(json?.error || json?.message || "Could not send the link. Check the address and try again.");
    }
    setSent(true);
    setWait(60);
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center gap-8 px-5 py-16">
      <div>
        <p className="text-xs uppercase tracking-[0.3em]" style={{ color: "var(--ink-2)" }}>
          {app}
        </p>
        <h1 className="mt-2 text-3xl font-medium">{sent ? "Check your email" : "Sign in"}</h1>
        <p className="mt-2 text-sm" style={{ color: "var(--ink-2)" }}>
          {sent ? (
            <>
              We sent a sign-in link to <strong>{email.trim()}</strong>. Open it on this device. It works once and expires in 15 minutes.
            </>
          ) : (
            "Enter your email and we will send you a link to sign in. No password needed, and a new account is made the first time."
          )}
        </p>
      </div>

      <form onSubmit={send} className="grid gap-4">
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" />
        </div>
        <button type="submit" className="btn-primary justify-center" disabled={busy || wait > 0}>
          {busy ? "Sending" : sent ? (wait > 0 ? `Send again in ${wait}s` : "Send again") : "Email me a sign-in link"}
        </button>
        {error && (
          <p className="text-sm text-red-700" role="alert">
            {error}
          </p>
        )}
      </form>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}

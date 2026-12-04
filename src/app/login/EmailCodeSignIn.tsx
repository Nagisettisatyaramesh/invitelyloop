"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import shared from "@/app/landing.module.css";
import { authClient } from "@/lib/auth-client";
import { isAdminEmail } from "@/app/admin/login/actions";

// Sign in with an email and a 6-digit code sent to it (a new account is made the first time).
// adminOnly (the admin sign-in): a code is only sent to an admin email.
export function EmailCodeSignIn({ next, adminOnly = false }: { next: string; adminOnly?: boolean }) {
  const router = useRouter();
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [wait, setWait] = useState(0);
  const codeInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (wait <= 0) return;
    const t = window.setTimeout(() => setWait((w) => w - 1), 1000);
    return () => window.clearTimeout(t);
  }, [wait]);
  useEffect(() => { if (step === "code") codeInput.current?.focus(); }, [step]);

  async function send(e?: React.FormEvent) {
    e?.preventDefault();
    if (busy || wait > 0) return;
    setBusy(true);
    setError("");
    if (adminOnly && !(await isAdminEmail(email).catch(() => false))) {
      setBusy(false);
      setError("That email is not an admin. Use an email listed in ADMIN_EMAILS.");
      return;
    }
    const { error } = await authClient.emailOtp.sendVerificationOtp({ email: email.trim().toLowerCase(), type: "sign-in" })
      .catch(() => ({ error: { message: "" } as { message?: string; status?: number } }));
    setBusy(false);
    if (error) {
      setError(error.status === 429 ? "Too many attempts. Please wait a minute and try again." : "The code could not be sent. Check the email address and try again.");
      return;
    }
    setCode("");
    setStep("code");
    setWait(60);
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    if (busy || code.length !== 6) return;
    setBusy(true);
    setError("");
    const { error } = await authClient.signIn.emailOtp({ email: email.trim().toLowerCase(), otp: code })
      .catch(() => ({ error: { message: "" } as { message?: string; status?: number; code?: string } }));
    if (error) {
      setBusy(false);
      setCode("");
      setError(/TOO_MANY|attempt/i.test(`${(error as { code?: string }).code ?? ""} ${error.message ?? ""}`)
        ? "Too many wrong codes. Send a new code."
        : "That code is wrong or has expired. Try again or send a new code.");
      return;
    }
    router.replace(next);
    router.refresh();
  }

  const field = { borderColor: "var(--line-2)" };
  return step === "email" ? (
    <form onSubmit={send} className="grid gap-2">
      <label htmlFor="signin-email" className="text-sm font-medium">{adminOnly ? "Admin email" : "Email"}</label>
      <input id="signin-email" type="email" required autoComplete="email" autoFocus value={email} onChange={(e) => setEmail(e.target.value)}
        placeholder="you@gmail.com" className="rounded-md border px-3 py-2" style={field} />
      <button type="submit" className={shared.primary} disabled={busy || wait > 0}>{busy ? "Sending…" : "Email me a code"}</button>
      {error && <p role="alert" style={{ color: "#7c2a1d", fontSize: ".9rem" }}>{error}</p>}
    </form>
  ) : (
    <form onSubmit={verify} className="grid gap-2">
      <p className="text-sm">We sent a 6-digit code to <strong>{email.trim()}</strong>. It expires in 10 minutes. Check your spam folder if you do not see it.</p>
      <label htmlFor="signin-code" className="text-sm font-medium">6-digit code</label>
      <input id="signin-code" ref={codeInput} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required
        value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="123456"
        className="rounded-md border px-3 py-2" style={{ ...field, letterSpacing: ".4em", fontSize: "1.25rem", textAlign: "center" }} />
      <button type="submit" className={shared.primary} disabled={busy || code.length !== 6}>{busy ? "Checking…" : "Sign in"}</button>
      <div className="flex justify-between text-sm">
        <button type="button" className="underline underline-offset-4" onClick={() => { setStep("email"); setError(""); }}>Use another email</button>
        <button type="button" className="underline underline-offset-4 disabled:no-underline disabled:opacity-60" disabled={busy || wait > 0} onClick={() => send()}>
          {wait > 0 ? `Send again in ${wait}s` : "Send a new code"}
        </button>
      </div>
      {error && <p role="alert" style={{ color: "#7c2a1d", fontSize: ".9rem" }}>{error}</p>}
    </form>
  );
}

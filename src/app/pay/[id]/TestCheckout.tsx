"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import shared from "@/app/landing.module.css";
import { payForInvite } from "./actions";

// The test gateway: two buttons standing in for a real checkout (Razorpay later). Nothing is
// charged; the outcome is recorded like a real payment would be.
export function TestCheckout({ inviteId, amountLabel }: { inviteId: string; amountLabel: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");

  const pay = (outcome: "paid" | "failed") => start(async () => {
    setError("");
    const result = await payForInvite(inviteId, outcome);
    if (result.ok) {
      router.push(`/dashboard?published=${encodeURIComponent(inviteId)}`);
      router.refresh();
    } else setError(result.error);
  });

  return (
    <div className="grid gap-3">
      <p role="note" className="rounded-md px-3 py-2 text-sm" style={{ background: "#fff4d6", color: "#6b4e00", border: "1px solid #ecd28a" }}>
        <strong>Test payment.</strong> No money is charged. A real payment gateway (UPI, cards) replaces this before launch.
      </p>
      <button type="button" className={shared.primary} disabled={pending} onClick={() => pay("paid")}>
        {pending ? "Processing…" : `Pay ${amountLabel} and publish (test)`}
      </button>
      <button type="button" className={shared.secondary} disabled={pending} onClick={() => pay("failed")}>Simulate a failed payment</button>
      {error && <p role="alert" style={{ color: "#7c2a1d" }}>{error}</p>}
    </div>
  );
}

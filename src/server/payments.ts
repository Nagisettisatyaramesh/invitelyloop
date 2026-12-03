import "server-only";
import { and, desc, eq } from "drizzle-orm";
import { getDb, schema } from "./db";
import type { SignedIn } from "./session";
import { manageableInvite, setPublished, type Result } from "./invites";

// Publishing an invitation costs a one-time payment. Saving, previewing and editing stay free;
// once an invitation is paid for, it can be unpublished and published again without paying.
//
// For now the only gateway is "test": a checkout page in this app with Pay and Fail buttons,
// so the whole flow can be tried without a payment account and no money moves. A real gateway
// (Razorpay) replaces startTestPayment / finishTestPayment later: create an order on the
// server, open its checkout, verify its signature and webhook, then call markPaid.

// The price, set on the server only (never taken from the browser). PAYMENT_AMOUNT_PAISE
// overrides it: 19900 is ₹199.
export function price(): { amount: number; currency: "INR"; label: string } {
  const fromEnv = Number(process.env.PAYMENT_AMOUNT_PAISE);
  const amount = Number.isInteger(fromEnv) && fromEnv >= 100 ? fromEnv : 19900;
  const rupees = amount / 100;
  return { amount, currency: "INR", label: `₹${Number.isInteger(rupees) ? rupees : rupees.toFixed(2)}` };
}

// Which gateway is in use. Only "test" exists so far.
export const PAYMENT_PROVIDER = "test" as const;

export async function isPaid(inviteId: string): Promise<boolean> {
  const [row] = await getDb().select({ id: schema.payments.id }).from(schema.payments)
    .where(and(eq(schema.payments.inviteId, inviteId), eq(schema.payments.status, "paid"))).limit(1);
  return Boolean(row);
}

export async function paymentsFor(inviteId: string) {
  return getDb().select().from(schema.payments).where(eq(schema.payments.inviteId, inviteId)).orderBy(desc(schema.payments.createdAt));
}

// A payment attempt for an invitation this person may manage.
export async function startTestPayment(user: SignedIn, inviteId: string): Promise<Result<{ paymentId: string }>> {
  const invite = await manageableInvite(user, inviteId);
  if (!invite) return { error: "This invitation was not found." };
  if (invite.takenDown) return { error: "This invitation was taken down and cannot be published." };
  if (await isPaid(inviteId)) return { error: "This invitation is already paid for." };
  const { amount, currency } = price();
  const paymentId = crypto.randomUUID();
  await getDb().insert(schema.payments).values({ id: paymentId, inviteId, userId: user.id, amount, currency, provider: PAYMENT_PROVIDER });
  return { ok: true, paymentId };
}

// The test checkout's answer: "paid" records the payment and publishes the invitation; "failed"
// records a failed attempt and leaves the invitation as a draft.
export async function finishTestPayment(user: SignedIn, paymentId: string, outcome: "paid" | "failed"): Promise<Result<{ inviteId: string }>> {
  const [payment] = await getDb().select().from(schema.payments).where(eq(schema.payments.id, paymentId)).limit(1);
  if (!payment || payment.provider !== "test" || payment.status !== "created") return { error: "This payment is no longer open. Start again." };
  if (!(await manageableInvite(user, payment.inviteId))) return { error: "This invitation was not found." };
  if (outcome === "failed") {
    await getDb().update(schema.payments).set({ status: "failed" }).where(eq(schema.payments.id, paymentId));
    return { error: "The payment did not go through (test). Nothing was charged. Try again." };
  }
  await markPaid(paymentId, `test_${paymentId.slice(0, 8)}`);
  const published = await setPublished(user, payment.inviteId, true);
  return published.ok ? { ok: true, inviteId: payment.inviteId } : published;
}

// The one place a payment becomes paid: the test checkout now, a verified gateway later.
export async function markPaid(paymentId: string, providerRef: string) {
  await getDb().update(schema.payments).set({ status: "paid", providerRef, paidAt: new Date() }).where(eq(schema.payments.id, paymentId));
}

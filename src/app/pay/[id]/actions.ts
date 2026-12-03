"use server";
import { revalidatePath } from "next/cache";
import { currentUser } from "@/server/session";
import { finishTestPayment, startTestPayment } from "@/server/payments";

// The test checkout's buttons. The server decides the amount and checks the invitation's owner;
// the browser only says which invitation and which test outcome.
export async function payForInvite(inviteId: string, outcome: "paid" | "failed") {
  const user = await currentUser();
  if (!user) return { error: "Your session ended. Sign in again to continue." };
  const started = await startTestPayment(user, inviteId);
  if (!started.ok) return started;
  const result = await finishTestPayment(user, started.paymentId, outcome === "paid" ? "paid" : "failed");
  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/${inviteId}`);
  revalidatePath("/admin/invites");
  return result;
}

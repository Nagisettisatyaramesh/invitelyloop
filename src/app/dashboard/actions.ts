"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAuth } from "@/server/auth";
import { currentUser } from "@/server/session";
import * as invites from "@/server/invites";
import type { Failure } from "@/server/invites";
import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/server/db";

// Every action checks on the server who is signed in and that they may manage the invitation
// (src/server/invites.ts); nothing the browser sends is trusted for that.

const signedOut: Failure = { error: "Your session ended. Sign in again to continue." };

function refresh(id?: string) {
  revalidatePath("/dashboard");
  if (id) revalidatePath(`/dashboard/${id}`);
}

export async function createInvite(templateKey: string, draft: unknown) {
  const user = await currentUser();
  if (!user) return signedOut;
  const result = await invites.createInvite(user, templateKey, draft);
  if (result.ok) refresh();
  return result;
}

export async function saveInvite(id: string, draft: unknown) {
  const user = await currentUser();
  if (!user) return signedOut;
  const result = await invites.saveInvite(user, id, draft);
  if (result.ok) refresh(id);
  return result;
}

export async function setPublished(id: string, published: boolean) {
  const user = await currentUser();
  if (!user) return signedOut;
  const result = await invites.setPublished(user, id, published);
  if (result.ok) refresh(id);
  return result;
}

export async function duplicateInvite(id: string) {
  const user = await currentUser();
  if (!user) return signedOut;
  const result = await invites.duplicateInvite(user, id);
  if (result.ok) refresh();
  return result;
}

export async function deleteInvite(id: string) {
  const user = await currentUser();
  if (!user) return signedOut;
  const result = await invites.deleteInvite(user, id);
  if (result.ok) refresh();
  return result;
}

// A host deletes their own account: their invitations first (so none stays live without a
// host), then the account, its sign-ins and sessions (the database cascades those).
export async function deleteMyAccount() {
  const user = await currentUser();
  if (!user) return signedOut;
  const db = getDb();
  await db.delete(schema.invites).where(eq(schema.invites.ownerId, user.id));
  await getAuth().api.signOut({ headers: await headers() }).catch(() => null);
  await db.delete(schema.user).where(eq(schema.user.id, user.id));
  redirect("/login?deleted=1");
}

export async function signOut() {
  await getAuth().api.signOut({ headers: await headers() }).catch(() => null);
  redirect("/");
}

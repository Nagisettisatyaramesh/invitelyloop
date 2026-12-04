import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getAuth } from "./auth";

export type SignedIn = { id: string; email: string; name: string; image: string | null; isAdmin: boolean };

// The signed-in person, or null. Asked once per request however many components need it.
export const currentUser = cache(async (): Promise<SignedIn | null> => {
  const found = await getAuth().api.getSession({ headers: await headers() }).catch(() => null);
  const u = found?.user;
  if (!u || u.banned) return null;
  return { id: u.id, email: u.email, name: u.name, image: u.image ?? null, isAdmin: u.role === "admin" };
});

// For pages: signed out goes to sign-in and comes back to `next`.
export async function requireUser(next: string): Promise<SignedIn> {
  const user = await currentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return user;
}

// For admin pages: anyone who is not signed in as an admin goes to the admin sign-in
// (/admin/login), separate from the hosts' sign-in, which also works while a host is signed in.
export async function requireAdmin(next: string): Promise<SignedIn> {
  const user = await currentUser();
  if (!user?.isAdmin) redirect(`/admin/login?next=${encodeURIComponent(next)}`);
  return user;
}

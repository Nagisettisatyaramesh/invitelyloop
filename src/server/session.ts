import "server-only";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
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

// For admin pages: anyone else sees "not found", so the admin area is not even confirmed.
export async function requireAdmin(next: string): Promise<SignedIn> {
  const user = await requireUser(next);
  if (!user.isAdmin) notFound();
  return user;
}

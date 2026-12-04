"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { safeNext } from "@/lib/next-path";
import { getAuth } from "@/server/auth";

// Signs out and comes back to the sign-in page, to sign in with another account (an admin's).
export async function switchAccount(formData: FormData) {
  await getAuth().api.signOut({ headers: await headers() }).catch(() => null);
  redirect(`/login?next=${encodeURIComponent(safeNext(String(formData.get("next") ?? "")))}`);
}

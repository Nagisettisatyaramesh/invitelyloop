import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { api, currentUser } from "@/lib/backend/server";
import { TEMPLATES } from "@/lib/templates";
import { TemplateAdmin, type StoredTemplate } from "./TemplateAdmin";

export const metadata: Metadata = { title: "Template admin", robots: { index: false, follow: false } };

export default async function TemplateAdminPage() {
  const user = await currentUser();
  if (!user) redirect("/login?next=/admin/templates");
  if (!user.isAdmin) notFound();
  const { data } = await api<StoredTemplate[]>("/api/v1/invitely/admin/templates");
  return <TemplateAdmin stored={data ?? []} bases={TEMPLATES} />;
}

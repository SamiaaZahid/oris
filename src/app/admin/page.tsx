import React from "react";
import { redirect } from "next/navigation";
import { getCurrentUserAndProfile } from "@/lib/auth-helpers";
import { AdminPortal } from "@/components/admin-portal";

export default async function AdminPage() {
  const { user, profile } = await getCurrentUserAndProfile();

  if (!user) {
    redirect("/login?next=/admin");
  }

  if (profile?.role !== "admin") {
    redirect("/dashboard");
  }

  return <AdminPortal />;
}

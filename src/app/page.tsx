import React from "react";
import { getCurrentUserAndProfile } from "@/lib/auth-helpers";
import { RoleSelectionHome } from "@/components/role-selection-home";

export default async function HomePage() {
  const { user, profile } = await getCurrentUserAndProfile();

  return (
    <RoleSelectionHome
      userRole={profile?.role ?? null}
      userEmail={user?.email ?? null}
    />
  );
}

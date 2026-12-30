import React from "react";
import { getCurrentUserAndProfile } from "@/lib/auth-helpers";
import { ToolsWorkspace } from "@/components/tools-workspace";

export default async function ToolsPage() {
  const { user, profile } = await getCurrentUserAndProfile();
  const canUploadFiles =
    profile?.role === "premium" || profile?.role === "admin";

  return (
    <ToolsWorkspace
      canUploadFiles={Boolean(canUploadFiles)}
      isAuthenticated={Boolean(user)}
    />
  );
}

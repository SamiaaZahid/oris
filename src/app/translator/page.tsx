import React from "react";
import { getCurrentUserAndProfile, getPlanLimits, UserRole } from "@/lib/auth-helpers";
import { TranslatorWorkspace } from "@/components/translator-workspace";

export default async function TranslatorPage({
  searchParams,
}: {
  searchParams: Promise<{ text?: string; to?: string }>;
}) {
  const params = await searchParams;
  const { user, profile } = await getCurrentUserAndProfile();
  const role: UserRole = profile?.role ?? (user ? "user" : "guest");
  const plan = await getPlanLimits(role);

  return (
    <TranslatorWorkspace
      initialText={params.text || ""}
      initialTarget={params.to || profile?.default_lang || "es"}
      initialTone={profile?.default_tone || "Standard"}
      maxChars={plan.max_chars}
      planName={plan.name}
      isAuthenticated={Boolean(user)}
    />
  );
}

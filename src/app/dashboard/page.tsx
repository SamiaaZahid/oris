import React from "react";
import { redirect } from "next/navigation";
import { getCurrentUserAndProfile, getPlanLimits } from "@/lib/auth-helpers";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { DashboardClient } from "@/components/dashboard-client";

export default async function DashboardPage() {
  const { user, profile } = await getCurrentUserAndProfile();
  if (!user || !profile) {
    redirect("/login?next=/dashboard");
  }

  const plan = await getPlanLimits(profile.role);
  const supabase = await createServerSupabaseClient();
  const todayStart = `${new Date().toISOString().slice(0, 10)}T00:00:00.000Z`;

  let todayCount = 0;
  let translations = [];
  let payments = [];

  if (supabase) {
    const [countRes, transRes, payRes] = await Promise.all([
      supabase
        .from("translations")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id)
        .gte("created_at", todayStart),
      supabase
        .from("translations")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(50),
      supabase
        .from("payments")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(20),
    ]);

    todayCount = countRes.count ?? 0;
    translations = transRes.data ?? [];
    payments = payRes.data ?? [];
  }

  return (
    <DashboardClient
      profile={profile}
      plan={plan}
      todayCount={todayCount}
      initialTranslations={translations}
      payments={payments}
    />
  );
}

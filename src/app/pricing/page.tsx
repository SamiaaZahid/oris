import React from "react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getCurrentUserAndProfile } from "@/lib/auth-helpers";
import { DEFAULT_PLANS } from "@/lib/constants";
import { PricingClient } from "@/components/pricing-client";

export default async function PricingPage() {
  const { user, profile } = await getCurrentUserAndProfile();
  const supabase = await createServerSupabaseClient();

  let plans = DEFAULT_PLANS;
  if (supabase) {
    const { data } = await supabase
      .from("plans")
      .select("*")
      .order("price_monthly", { ascending: true });
    if (data && data.length > 0) {
      plans = data;
    }
  }

  return (
    <PricingClient
      plans={plans}
      currentRole={profile?.role ?? null}
      isAuthenticated={Boolean(user)}
    />
  );
}

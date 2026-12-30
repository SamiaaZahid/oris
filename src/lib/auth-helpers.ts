import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { DEFAULT_PLANS } from "@/lib/constants";

export type UserRole = "guest" | "user" | "premium" | "admin";

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: "user" | "premium" | "admin";
  is_blocked: boolean;
  default_lang: string;
  default_tone: string;
  theme: "light" | "dark";
  created_at: string;
}

export async function getCurrentUserAndProfile(): Promise<{
  user: { id: string; email?: string } | null;
  profile: UserProfile | null;
}> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { user: null, profile: null };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { user: null, profile: null };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  return {
    user: { id: user.id, email: user.email },
    profile: (profile as UserProfile | null) ?? null,
  };
}

export async function getPlanLimits(role: UserRole) {
  const planId =
    role === "admin" || role === "premium"
      ? "premium"
      : role === "user"
      ? "free"
      : "guest";

  const supabase = await createServerSupabaseClient();
  if (supabase) {
    const { data } = await supabase
      .from("plans")
      .select("*")
      .eq("id", planId)
      .single();
    if (data) {
      return data as {
        id: string;
        name: string;
        daily_limit: number;
        max_chars: number;
        can_upload_files: boolean;
        price_monthly: number;
      };
    }
  }

  return (
    DEFAULT_PLANS.find((p) => p.id === planId) ?? DEFAULT_PLANS[0]
  );
}

export async function logServerError(route: string, message: string) {
  try {
    const admin = createAdminSupabaseClient();
    if (!admin) return;
    await admin.from("error_logs").insert({
      route,
      message: message.slice(0, 1000),
    });
  } catch {
    // Never throw from error logger
  }
}

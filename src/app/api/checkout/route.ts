import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUserAndProfile, logServerError } from "@/lib/auth-helpers";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const CheckoutSchema = z.object({
  action: z.enum(["upgrade", "cancel"]).default("upgrade"),
  planId: z.enum(["premium"]).default("premium"),
});

export async function POST(req: NextRequest) {
  try {
    const { user, profile } = await getCurrentUserAndProfile();
    if (!user || !profile) {
      return NextResponse.json(
        { error: "Please sign in to manage your subscription." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const parsed = CheckoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid checkout request." }, { status: 400 });
    }

    const admin = createAdminSupabaseClient();
    const supabase = await createServerSupabaseClient();
    const db = admin || supabase;

    if (!db) {
      return NextResponse.json(
        { error: "Database is not configured." },
        { status: 500 }
      );
    }

    if (parsed.data.action === "cancel") {
      if (profile.role !== "admin") {
        await db
          .from("profiles")
          .update({ role: "user" })
          .eq("id", user.id);
      }

      return NextResponse.json({
        success: true,
        role: profile.role === "admin" ? "admin" : "user",
        message: "Test-mode subscription cancelled. Reverted to Free plan.",
      });
    }

    const { data: planData } = await db
      .from("plans")
      .select("price_monthly")
      .eq("id", "premium")
      .single();

    const amount = planData?.price_monthly ?? 19;

    await db.from("payments").insert({
      user_id: user.id,
      plan_id: "premium",
      amount,
      currency: "USD",
      status: "succeeded",
      mode: "test",
    });

    if (profile.role !== "admin") {
      await db
        .from("profiles")
        .update({ role: "premium" })
        .eq("id", user.id);
    }

    return NextResponse.json({
      success: true,
      mode: "test",
      role: profile.role === "admin" ? "admin" : "premium",
      message: "Test-mode checkout succeeded. Premium features unlocked.",
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Checkout failed.";
    await logServerError("/api/checkout", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

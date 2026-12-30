import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUserAndProfile } from "@/lib/auth-helpers";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET() {
  const { profile } = await getCurrentUserAndProfile();
  if (!profile || profile.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const db = createAdminSupabaseClient() || (await createServerSupabaseClient());
  if (!db) {
    return NextResponse.json({ plans: [], payments: [] });
  }

  const [plansRes, paymentsRes] = await Promise.all([
    db.from("plans").select("*").order("price_monthly", { ascending: true }),
    db
      .from("payments")
      .select("*, profiles(email, full_name)")
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  return NextResponse.json({
    plans: plansRes.data ?? [],
    payments: paymentsRes.data ?? [],
  });
}

const PlanPatchSchema = z.object({
  id: z.string(),
  daily_limit: z.number().int().min(1).max(100000),
  max_chars: z.number().int().min(100).max(100000),
  can_upload_files: z.boolean(),
  price_monthly: z.number().min(0).max(10000),
});

export async function PATCH(req: NextRequest) {
  const { profile } = await getCurrentUserAndProfile();
  if (!profile || profile.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = PlanPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid plan update" }, { status: 400 });
  }

  const db = createAdminSupabaseClient() || (await createServerSupabaseClient());
  if (!db) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 500 });
  }

  const { id, ...fields } = parsed.data;
  const { error } = await db
    .from("plans")
    .update({ ...fields, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}

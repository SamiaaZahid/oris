import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUserAndProfile } from "@/lib/auth-helpers";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const ProfileSchema = z.object({
  full_name: z.string().trim().max(120).optional(),
  default_lang: z.string().trim().min(2).max(20).optional(),
  default_tone: z
    .enum(["Standard", "Formal", "Casual", "Professional", "Academic"])
    .optional(),
  theme: z.enum(["light", "dark"]).optional(),
});

export async function PATCH(req: NextRequest) {
  const { user } = await getCurrentUserAndProfile();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = ProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid profile fields" }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 500 });
  }

  const { error } = await supabase
    .from("profiles")
    .update(parsed.data)
    .eq("id", user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}

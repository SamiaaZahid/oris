import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUserAndProfile } from "@/lib/auth-helpers";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

async function requireAdmin() {
  const { profile } = await getCurrentUserAndProfile();
  return profile?.role === "admin" ? profile : null;
}

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const db = createAdminSupabaseClient() || (await createServerSupabaseClient());
  if (!db) {
    return NextResponse.json({ faqs: [], settings: [] });
  }

  const [faqsRes, settingsRes] = await Promise.all([
    db.from("faqs").select("*").order("sort_order", { ascending: true }),
    db.from("site_settings").select("*").order("key", { ascending: true }),
  ]);

  return NextResponse.json({
    faqs: faqsRes.data ?? [],
    settings: settingsRes.data ?? [],
  });
}

const FaqCreateSchema = z.object({
  kind: z.literal("faq"),
  question: z.string().trim().min(3),
  answer: z.string().trim().min(3),
  sort_order: z.number().int().default(0),
});

export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = FaqCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid FAQ payload" }, { status: 400 });
  }

  const db = createAdminSupabaseClient() || (await createServerSupabaseClient());
  if (!db) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 500 });
  }

  const { data, error } = await db
    .from("faqs")
    .insert({
      question: parsed.data.question,
      answer: parsed.data.answer,
      sort_order: parsed.data.sort_order,
      is_published: true,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ faq: data });
}

export async function PATCH(req: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const db = createAdminSupabaseClient() || (await createServerSupabaseClient());
  if (!db) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 500 });
  }

  if (body.kind === "setting") {
    const { key, value } = body as { key: string; value: string };
    const { error } = await db
      .from("site_settings")
      .upsert({ key, value, updated_at: new Date().toISOString() });
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ success: true });
  }

  if (body.kind === "faq") {
    const { id, question, answer, is_published } = body as {
      id: string;
      question?: string;
      answer?: string;
      is_published?: boolean;
    };
    const updates: Record<string, unknown> = {};
    if (question !== undefined) updates.question = question;
    if (answer !== undefined) updates.answer = answer;
    if (is_published !== undefined) updates.is_published = is_published;

    const { error } = await db.from("faqs").update(updates).eq("id", id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ error: "Unknown content kind" }, { status: 400 });
}

export async function DELETE(req: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing FAQ id" }, { status: 400 });
  }

  const db = createAdminSupabaseClient() || (await createServerSupabaseClient());
  if (!db) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 500 });
  }

  const { error } = await db.from("faqs").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}

import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import {
  getCurrentUserAndProfile,
  getPlanLimits,
  logServerError,
  UserRole,
} from "@/lib/auth-helpers";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { runGeminiTextTask } from "@/lib/gemini";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const TranslateSchema = z.object({
  text: z.string().trim().min(1, "Input text is required."),
  sourceLang: z.string().trim().min(2).max(20).default("auto"),
  targetLang: z.string().trim().min(2).max(20),
  tone: z
    .enum(["Standard", "Formal", "Casual", "Professional", "Academic"])
    .default("Standard"),
  mode: z
    .enum(["translate", "grammar", "rewrite", "summarize"])
    .default("translate"),
  saveToHistory: z.boolean().optional().default(true),
});

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req.headers);
    const rate = checkRateLimit(`translate:${ip}`, 30, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many requests. Please wait a moment and try again." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = TranslateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid request payload." },
        { status: 400 }
      );
    }

    const { text, sourceLang, targetLang, tone, mode, saveToHistory } =
      parsed.data;

    const { user, profile } = await getCurrentUserAndProfile();
    if (profile?.is_blocked) {
      return NextResponse.json(
        { error: "Your account has been suspended. Contact support." },
        { status: 403 }
      );
    }

    const role: UserRole = profile?.role ?? (user ? "user" : "guest");
    const plan = await getPlanLimits(role);

    if (text.length > plan.max_chars) {
      return NextResponse.json(
        {
          error: `Text exceeds your ${plan.name} plan limit of ${plan.max_chars} characters.`,
        },
        { status: 400 }
      );
    }

    const todayKey = new Date().toISOString().slice(0, 10);
    const cookieStore = await cookies();
    let guestCount = 0;

    if (!user) {
      const rawCookie = cookieStore.get("oris_guest_usage")?.value;
      if (rawCookie) {
        try {
          const parsedCookie = JSON.parse(rawCookie) as {
            date: string;
            count: number;
          };
          if (parsedCookie.date === todayKey) {
            guestCount = parsedCookie.count;
          }
        } catch {
          guestCount = 0;
        }
      }

      if (guestCount >= plan.daily_limit) {
        return NextResponse.json(
          {
            error: `Guest daily limit (${plan.daily_limit} translations) reached. Create a free account or upgrade to continue.`,
          },
          { status: 429 }
        );
      }
    } else {
      const supabase = await createServerSupabaseClient();
      if (supabase) {
        const startOfDay = `${todayKey}T00:00:00.000Z`;
        const { count } = await supabase
          .from("translations")
          .select("id", { count: "exact", head: true })
          .eq("user_id", user.id)
          .gte("created_at", startOfDay);

        if ((count ?? 0) >= plan.daily_limit) {
          return NextResponse.json(
            {
              error: `Daily limit (${plan.daily_limit} translations) reached for your ${plan.name} plan.`,
            },
            { status: 429 }
          );
        }
      }
    }

    const result = await runGeminiTextTask({
      text,
      sourceLang,
      targetLang,
      tone,
      mode,
    });

    let savedId: string | null = null;
    if (user && saveToHistory) {
      const supabase = await createServerSupabaseClient();
      if (supabase) {
        const { data: inserted } = await supabase
          .from("translations")
          .insert({
            user_id: user.id,
            source_lang: sourceLang,
            target_lang: targetLang,
            tone,
            mode,
            input_text: text,
            output_text: result.output,
          })
          .select("id")
          .single();
        savedId = inserted?.id ?? null;
      }
    }

    const response = NextResponse.json({
      output: result.output,
      savedId,
      plan: plan.name,
      remainingToday: !user ? Math.max(0, plan.daily_limit - (guestCount + 1)) : null,
    });

    if (!user) {
      response.cookies.set(
        "oris_guest_usage",
        JSON.stringify({ date: todayKey, count: guestCount + 1 }),
        {
          httpOnly: true,
          sameSite: "lax",
          path: "/",
          maxAge: 60 * 60 * 24,
        }
      );
    }

    return response;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Translation failed.";
    await logServerError("/api/translate", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

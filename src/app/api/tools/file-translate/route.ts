import { NextRequest, NextResponse } from "next/server";
import {
  getCurrentUserAndProfile,
  getPlanLimits,
  logServerError,
} from "@/lib/auth-helpers";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { runGeminiFileTranslate, runGeminiTextTask } from "@/lib/gemini";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
  "text/plain",
]);

const MAX_FILE_BYTES = 8 * 1024 * 1024; // 8 MB

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req.headers);
    const rate = checkRateLimit(`file-translate:${ip}`, 10, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Rate limit exceeded. Please wait a minute." },
        { status: 429 }
      );
    }

    const { user, profile } = await getCurrentUserAndProfile();
    if (!user || !profile) {
      return NextResponse.json(
        { error: "Authentication required for Document & Image Scan Translation." },
        { status: 401 }
      );
    }

    if (profile.is_blocked) {
      return NextResponse.json(
        { error: "Account suspended." },
        { status: 403 }
      );
    }

    if (profile.role !== "premium" && profile.role !== "admin") {
      return NextResponse.json(
        {
          error:
            "Document & Image Scan Translation is available on the Premium plan.",
        },
        { status: 403 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file");
    const targetLang = String(formData.get("targetLang") || "en");
    const tone = String(formData.get("tone") || "Standard");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        {
          error:
            "Unsupported file type. Upload JPG, PNG, WEBP, PDF, or TXT files.",
        },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { error: "File exceeds the 8 MB maximum size." },
        { status: 400 }
      );
    }

    const plan = await getPlanLimits(profile.role);
    let extractedText = "";
    let translatedText = "";

    if (file.type === "text/plain") {
      extractedText = (await file.text()).trim();
      if (!extractedText) {
        return NextResponse.json(
          { error: "The uploaded text file is empty." },
          { status: 400 }
        );
      }
      const trimmed = extractedText.slice(0, plan.max_chars);
      const res = await runGeminiTextTask({
        text: trimmed,
        sourceLang: "auto",
        targetLang,
        tone,
        mode: "translate",
      });
      extractedText = trimmed;
      translatedText = res.output;
    } else {
      const arrayBuffer = await file.arrayBuffer();
      const base64Data = Buffer.from(arrayBuffer).toString("base64");
      const res = await runGeminiFileTranslate({
        base64Data,
        mimeType: file.type,
        targetLang,
        tone,
      });
      extractedText = res.extractedText;
      translatedText = res.translatedText;
    }

    const supabase = await createServerSupabaseClient();
    if (supabase) {
      await supabase.from("translations").insert({
        user_id: user.id,
        source_lang: "auto",
        target_lang: targetLang,
        tone,
        mode: "file",
        input_text: extractedText.slice(0, 12000),
        output_text: translatedText.slice(0, 12000),
      });
    }

    return NextResponse.json({
      extractedText,
      translatedText,
      fileName: file.name,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "File translation failed.";
    await logServerError("/api/tools/file-translate", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

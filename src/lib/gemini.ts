import { GoogleGenAI } from "@google/genai";
import { getLanguageByCode } from "@/lib/constants";

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured on the server.");
  }
  return new GoogleGenAI({ apiKey });
}

export type TranslationMode = "translate" | "grammar" | "rewrite" | "summarize";

export async function runGeminiTextTask(params: {
  text: string;
  sourceLang: string;
  targetLang: string;
  tone: string;
  mode: TranslationMode;
}): Promise<{ output: string; detectedSourceLang?: string }> {
  const ai = getGeminiClient();
  const targetName = getLanguageByCode(params.targetLang)?.name ?? params.targetLang;
  const sourceName =
    params.sourceLang === "auto"
      ? "Auto-detect"
      : getLanguageByCode(params.sourceLang)?.name ?? params.sourceLang;

  let systemInstruction = "";
  let prompt = "";

  if (params.mode === "translate") {
    systemInstruction =
      "You are Oris, a precision multilingual translator. Output ONLY the translated text without commentary, quotes, or markdown fences. Preserve paragraph breaks and formatting.";
    prompt = `Translate the following text from ${sourceName} into ${targetName} using a ${params.tone} tone.\n\nText:\n${params.text}`;
  } else if (params.mode === "grammar") {
    systemInstruction =
      "You are Oris, a precise grammar and clarity editor. Output ONLY the corrected text in the same language (or target language if requested) without explanations or markdown fences.";
    prompt = `Correct all grammar, spelling, and punctuation errors in the following text while keeping a ${params.tone} tone:\n\n${params.text}`;
  } else if (params.mode === "rewrite") {
    systemInstruction =
      "You are Oris, an editorial rewriting assistant. Output ONLY the rewritten text without commentary or markdown fences.";
    prompt = `Rewrite the following text in ${targetName} with a ${params.tone} tone so it reads naturally and clearly:\n\n${params.text}`;
  } else {
    systemInstruction =
      "You are Oris, a concise summarization assistant. Output ONLY the summary in the requested target language without commentary or markdown fences.";
    prompt = `Summarize the following text concisely in ${targetName} using a ${params.tone} tone:\n\n${params.text}`;
  }

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      systemInstruction,
      temperature: 0.2,
    },
  });

  const output = response.text?.trim() ?? "";
  if (!output) {
    throw new Error("Empty response returned from Gemini.");
  }

  return { output };
}

export async function runGeminiFileTranslate(params: {
  base64Data: string;
  mimeType: string;
  targetLang: string;
  tone: string;
}): Promise<{ extractedText: string; translatedText: string }> {
  const ai = getGeminiClient();
  const targetName = getLanguageByCode(params.targetLang)?.name ?? params.targetLang;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: [
      {
        inlineData: {
          mimeType: params.mimeType,
          data: params.base64Data,
        },
      },
      {
        text: `Extract all readable text from this file accurately, then translate it into ${targetName} using a ${params.tone} tone.
Return a strict JSON object with exactly two string keys: "extractedText" and "translatedText". Do not include markdown code fences.`,
      },
    ],
    config: {
      temperature: 0.1,
      responseMimeType: "application/json",
    },
  });

  const raw = response.text?.trim() ?? "";
  if (!raw) {
    throw new Error("Empty response returned from Gemini file processor.");
  }

  try {
    const parsed = JSON.parse(raw) as {
      extractedText?: string;
      translatedText?: string;
    };
    return {
      extractedText: parsed.extractedText?.trim() || "",
      translatedText: parsed.translatedText?.trim() || "",
    };
  } catch {
    return {
      extractedText: raw,
      translatedText: raw,
    };
  }
}

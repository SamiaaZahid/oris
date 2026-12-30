"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Check,
  Copy,
  Download,
  FileUp,
  Loader2,
  Lock,
  Sparkles,
  Volume2,
} from "lucide-react";
import {
  getLanguageByCode,
  isRtlLanguage,
  LANGUAGES,
  TONES,
  TRAVEL_PHRASES,
} from "@/lib/constants";
import { PageTransition } from "@/components/page-transition";

const CATEGORIES = [
  "Airport",
  "Hotel",
  "Food",
  "Emergency",
  "Directions",
] as const;

export function ToolsWorkspace({
  canUploadFiles,
  isAuthenticated,
}: {
  canUploadFiles: boolean;
  isAuthenticated: boolean;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [targetLang, setTargetLang] = useState("es");
  const [tone, setTone] = useState("Standard");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [extractedText, setExtractedText] = useState("");
  const [translatedText, setTranslatedText] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [activeCategory, setActiveCategory] =
    useState<(typeof CATEGORIES)[number]>("Airport");
  const [phraseLang, setPhraseLang] = useState("es");

  const targetRtl = isRtlLanguage(targetLang);
  const phraseRtl = isRtlLanguage(phraseLang);

  const handleFileChange = (selected: File | null) => {
    setError(null);
    setFile(selected);
  };

  const handleScanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError("Please select or drop a JPG, PNG, WEBP, PDF, or TXT file.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("targetLang", targetLang);
      formData.append("tone", tone);

      const res = await fetch("/api/tools/file-translate", {
        method: "POST",
        body: formData,
      });

      const data = (await res.json()) as {
        extractedText?: string;
        translatedText?: string;
        error?: string;
      };

      if (!res.ok) {
        throw new Error(data.error || "File translation failed.");
      }

      setExtractedText(data.extractedText || "");
      setTranslatedText(data.translatedText || "");
    } catch (err) {
      setError(err instanceof Error ? err.message : "File translation failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (text: string, key: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  const handleDownload = () => {
    if (!translatedText) return;
    const blob = new Blob([translatedText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `oris-translated-${targetLang}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const speakPhrase = (text: string, langCode: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = getLanguageByCode(langCode)?.speechCode || langCode;
    window.speechSynthesis.speak(utterance);
  };

  const filteredPhrases = TRAVEL_PHRASES.filter(
    (p) => p.category === activeCategory
  );

  return (
    <PageTransition className="mx-auto w-full max-w-6xl px-4 pt-8 pb-12 space-y-12">
      {/* Section 1: Document & Image Scan Translation */}
      <section>
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-[#63899A]">
              Multimodal OCR &amp; Translation
            </p>
            <h1 className="mt-1 font-serif text-3xl sm:text-4xl text-[#101C25] dark:text-[#E1EAEB]">
              Document &amp; Image Scan
            </h1>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white dark:bg-[#203746] px-3.5 py-1.5 font-mono text-xs text-[#35586A] dark:text-[#A3BBC4]">
            <Sparkles className="h-3.5 w-3.5 text-[#63899A]" />
            Premium &amp; Admin Feature
          </span>
        </div>

        {!canUploadFiles ? (
          <div className="rounded-3xl bg-white dark:bg-[#203746] p-8 text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E1EAEB] dark:bg-[#101C25] text-[#63899A]">
              <Lock className="h-5 w-5" />
            </div>
            <h2 className="font-serif text-2xl text-[#101C25] dark:text-[#E1EAEB]">
              Upgrade to scan documents and images
            </h2>
            <p className="mx-auto max-w-md text-sm text-[#35586A] dark:text-[#A3BBC4]">
              Upload JPG, PNG, WEBP, PDF, or TXT files for instant OCR extraction and translation. Available on Premium in test mode.
            </p>
            <div className="pt-2">
              <Link
                href={isAuthenticated ? "/pricing" : "/login?next=/pricing"}
                className="inline-flex items-center gap-2 rounded-full bg-[#203746] dark:bg-[#35586A] px-6 py-2.5 text-sm font-medium text-[#E1EAEB] hover:bg-[#35586A] dark:hover:bg-[#63899A] transition-colors"
              >
                {isAuthenticated ? "Upgrade in Test Mode" : "Sign in to Upgrade"}
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <form
              onSubmit={handleScanSubmit}
              className="rounded-3xl bg-white dark:bg-[#203746] p-6 space-y-5"
            >
              <label
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const dropped = e.dataTransfer.files?.[0] || null;
                  handleFileChange(dropped);
                }}
                className="flex flex-col items-center justify-center gap-3 rounded-2xl bg-[#E1EAEB] dark:bg-[#101C25] p-8 text-center cursor-pointer hover:bg-[#A3BBC4]/30 dark:hover:bg-[#35586A]/50 transition-colors"
              >
                <FileUp className="h-7 w-7 text-[#63899A]" />
                <div>
                  <p className="text-sm font-medium text-[#101C25] dark:text-[#E1EAEB]">
                    {file ? file.name : "Drop a file here or click to browse"}
                  </p>
                  <p className="mt-1 font-mono text-xs text-[#35586A] dark:text-[#A3BBC4]">
                    Supports JPG, PNG, WEBP, PDF, TXT (max 8 MB)
                  </p>
                </div>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,.pdf,.txt"
                  className="hidden"
                  onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
                />
              </label>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <select
                    value={targetLang}
                    onChange={(e) => setTargetLang(e.target.value)}
                    aria-label="Target language"
                    className="rounded-xl bg-[#E1EAEB] dark:bg-[#101C25] px-3.5 py-2 text-sm font-medium text-[#101C25] dark:text-[#E1EAEB] outline-none"
                  >
                    {LANGUAGES.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.name} ({l.nativeName})
                      </option>
                    ))}
                  </select>

                  <select
                    value={tone}
                    onChange={(e) => setTone(e.target.value)}
                    aria-label="Tone"
                    className="rounded-xl bg-[#E1EAEB] dark:bg-[#101C25] px-3.5 py-2 text-sm font-medium text-[#101C25] dark:text-[#E1EAEB] outline-none"
                  >
                    {TONES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={loading || !file}
                  className="inline-flex items-center gap-2 rounded-full bg-[#203746] dark:bg-[#35586A] px-6 py-2.5 text-sm font-medium text-[#E1EAEB] disabled:opacity-50 hover:bg-[#35586A] dark:hover:bg-[#63899A] transition-colors cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Scanning...
                    </>
                  ) : (
                    "Extract & Translate"
                  )}
                </button>
              </div>

              {error && (
                <div className="rounded-2xl bg-[#203746] dark:bg-[#101C25] px-4 py-3 text-sm text-[#E1EAEB]">
                  {error}
                </div>
              )}
            </form>

            {(extractedText || translatedText) && (
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div className="rounded-3xl bg-white dark:bg-[#203746] p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs uppercase tracking-wider text-[#63899A]">
                      Extracted Original
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(extractedText, "extracted")}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#E1EAEB] dark:bg-[#101C25] px-3 py-1 text-xs font-medium text-[#203746] dark:text-[#E1EAEB] cursor-pointer"
                    >
                      {copiedKey === "extracted" ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      Copy
                    </button>
                  </div>
                  <div className="max-h-80 overflow-y-auto whitespace-pre-wrap rounded-2xl bg-[#E1EAEB] dark:bg-[#101C25] p-4 text-sm leading-relaxed">
                    {extractedText}
                  </div>
                </div>

                <div className="rounded-3xl bg-white dark:bg-[#203746] p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs uppercase tracking-wider text-[#63899A]">
                      Translated Output {targetRtl ? "(RTL)" : ""}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopy(translatedText, "translated")}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#E1EAEB] dark:bg-[#101C25] px-3 py-1 text-xs font-medium text-[#203746] dark:text-[#E1EAEB] cursor-pointer"
                      >
                        {copiedKey === "translated" ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        Copy
                      </button>
                      <button
                        type="button"
                        onClick={handleDownload}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#203746] dark:bg-[#35586A] px-3 py-1 text-xs font-medium text-[#E1EAEB] cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download
                      </button>
                    </div>
                  </div>
                  <div
                    dir={targetRtl ? "rtl" : "ltr"}
                    className="max-h-80 overflow-y-auto whitespace-pre-wrap rounded-2xl bg-[#E1EAEB] dark:bg-[#101C25] p-4 text-sm leading-relaxed"
                  >
                    {translatedText}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Section 2: Common Travel Phrases */}
      <section>
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-[#63899A]">
              Phrasebook
            </p>
            <h2 className="mt-1 font-serif text-3xl text-[#101C25] dark:text-[#E1EAEB]">
              Common Travel Phrases
            </h2>
          </div>

          <select
            value={phraseLang}
            onChange={(e) => setPhraseLang(e.target.value)}
            aria-label="Phrasebook language"
            className="rounded-xl bg-white dark:bg-[#203746] px-4 py-2 text-sm font-medium text-[#101C25] dark:text-[#E1EAEB] outline-none"
          >
            <option value="es">Spanish (Español)</option>
            <option value="fr">French (Français)</option>
            <option value="ur">Urdu (اردو)</option>
            <option value="ar">Arabic (العربية)</option>
            <option value="ja">Japanese (日本語)</option>
            <option value="de">German (Deutsch)</option>
          </select>
        </div>

        <div className="mb-4 flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`relative rounded-full px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "text-[#E1EAEB]"
                    : "bg-white dark:bg-[#203746] text-[#203746] dark:text-[#A3BBC4] hover:text-[#101C25]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="oris-phrase-cat"
                    className="absolute inset-0 rounded-full bg-[#203746] dark:bg-[#35586A]"
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredPhrases.map((item) => {
            const translated = item.translations[phraseLang] || item.english;
            return (
              <div
                key={item.id}
                className="rounded-3xl bg-white dark:bg-[#203746] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <p className="text-xs font-mono uppercase tracking-wider text-[#63899A]">
                    {item.category}
                  </p>
                  <p className="text-sm text-[#35586A] dark:text-[#A3BBC4]">
                    {item.english}
                  </p>
                  <p
                    dir={phraseRtl ? "rtl" : "ltr"}
                    className="text-lg font-medium text-[#101C25] dark:text-[#E1EAEB]"
                  >
                    {translated}
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-[#A3BBC4]/30 dark:border-[#35586A]">
                  <button
                    type="button"
                    onClick={() => handleCopy(translated, item.id)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#E1EAEB] dark:bg-[#101C25] px-3.5 py-1.5 text-xs font-medium text-[#203746] dark:text-[#E1EAEB] hover:bg-[#35586A] hover:text-[#E1EAEB] transition-colors cursor-pointer"
                  >
                    {copiedKey === item.id ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copiedKey === item.id ? "Copied" : "Copy"}
                  </button>
                  <button
                    type="button"
                    onClick={() => speakPhrase(translated, phraseLang)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#E1EAEB] dark:bg-[#101C25] px-3.5 py-1.5 text-xs font-medium text-[#203746] dark:text-[#E1EAEB] hover:bg-[#35586A] hover:text-[#E1EAEB] transition-colors cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    Play Audio
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </PageTransition>
  );
}

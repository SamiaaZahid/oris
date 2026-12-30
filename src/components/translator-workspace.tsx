"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeftRight,
  Bookmark,
  Check,
  Copy,
  Loader2,
  Mic,
  MicOff,
  Share2,
  Sparkles,
  Volume2,
  X,
} from "lucide-react";
import {
  getLanguageByCode,
  isRtlLanguage,
  LANGUAGES,
  TONES,
} from "@/lib/constants";
import { PageTransition } from "@/components/page-transition";

type Mode = "translate" | "grammar" | "rewrite" | "summarize";

const MODES: { id: Mode; label: string; description: string }[] = [
  { id: "translate", label: "Translate", description: "Direct multilingual translation" },
  { id: "grammar", label: "Grammar Correction", description: "Fix grammar, spelling, and punctuation" },
  { id: "rewrite", label: "Rewrite", description: "Refine clarity and phrasing" },
  { id: "summarize", label: "Summarize", description: "Distill key points concisely" },
];

interface SpeechRecognitionEventLike {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function TranslatorWorkspace({
  initialText = "",
  initialTarget = "es",
  initialTone = "Standard",
  maxChars = 1000,
  planName = "Guest",
  isAuthenticated = false,
}: {
  initialText?: string;
  initialTarget?: string;
  initialTone?: string;
  maxChars?: number;
  planName?: string;
  isAuthenticated?: boolean;
}) {
  const [sourceLang, setSourceLang] = useState("auto");
  const [targetLang, setTargetLang] = useState(initialTarget);
  const [tone, setTone] = useState(initialTone);
  const [mode, setMode] = useState<Mode>("translate");
  const [inputText, setInputText] = useState(initialText);
  const [outputText, setOutputText] = useState("");
  const [savedId, setSavedId] = useState<string | null>(null);
  const [isFavorite, setIsFavorite] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);

  const [isRecording, setIsRecording] = useState(false);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const sourceRtl = sourceLang !== "auto" && isRtlLanguage(sourceLang);
  const targetRtl = isRtlLanguage(targetLang);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speakText = (text: string, langCode: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setVoiceNote("Speech synthesis is not supported in this browser.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const langObj = getLanguageByCode(langCode);
    utterance.lang = langObj?.speechCode || langCode;
    window.speechSynthesis.speak(utterance);
  };

  const runTranslation = async (
    textOverride?: string,
    autoSpeakOutput = false
  ) => {
    const textToProcess = (textOverride ?? inputText).trim();
    if (!textToProcess) {
      setError("Enter text or speak into the microphone to begin.");
      return;
    }
    if (textToProcess.length > maxChars) {
      setError(`Text exceeds your ${planName} limit of ${maxChars} characters.`);
      return;
    }

    setLoading(true);
    setError(null);
    setSavedId(null);
    setIsFavorite(false);

    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: textToProcess,
          sourceLang,
          targetLang,
          tone,
          mode,
          saveToHistory: isAuthenticated,
        }),
      });

      const data = (await res.json()) as {
        output?: string;
        savedId?: string | null;
        error?: string;
      };

      if (!res.ok || !data.output) {
        throw new Error(data.error || "Translation failed.");
      }

      setOutputText(data.output);
      setSavedId(data.savedId ?? null);

      if (autoSpeakOutput) {
        speakText(data.output, targetLang);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Translation failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleVoiceToggle = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };

    const SpeechRecognitionCtor =
      win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRecognitionCtor) {
      setVoiceNote(
        "Live voice input requires a browser supporting the Web Speech API (Chrome, Edge, or Safari)."
      );
      return;
    }

    setVoiceNote(null);
    setError(null);

    const recognition = new SpeechRecognitionCtor();
    const chosenSource =
      sourceLang === "auto"
        ? "en-US"
        : getLanguageByCode(sourceLang)?.speechCode || "en-US";
    recognition.lang = chosenSource;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript?.trim() || "";
      if (transcript) {
        setInputText(transcript);
        void runTranslation(transcript, true);
      }
    };

    recognition.onerror = (event) => {
      setVoiceNote(
        event.error === "not-allowed"
          ? "Microphone permission was denied."
          : "Could not capture speech. Please try again."
      );
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognitionRef.current = recognition;
    setIsRecording(true);
    recognition.start();
  };

  const handleSwapLanguages = () => {
    if (sourceLang === "auto") return;
    const prevSource = sourceLang;
    setSourceLang(targetLang);
    setTargetLang(prevSource);
    if (outputText) {
      setInputText(outputText);
      setOutputText(inputText);
    }
  };

  const handleCopy = async () => {
    if (!outputText) return;
    await navigator.clipboard.writeText(outputText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleShare = async () => {
    if (!outputText) return;
    if (navigator.share) {
      await navigator.share({ text: outputText });
    } else {
      await navigator.clipboard.writeText(outputText);
    }
    setShared(true);
    setTimeout(() => setShared(false), 1800);
  };

  const handleToggleFavorite = async () => {
    if (!isAuthenticated || !savedId) {
      setError("Sign in and run a translation to save favourites to your history.");
      return;
    }
    const next = !isFavorite;
    setIsFavorite(next);
    await fetch("/api/translations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: savedId, is_favorite: next }),
    });
  };

  return (
    <PageTransition className="mx-auto w-full max-w-6xl px-4 pt-8 pb-10">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-[#63899A]">
            Workspace &middot; {planName} Tier
          </p>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl text-[#101C25] dark:text-[#E1EAEB]">
            AI Translator &amp; Voice Studio
          </h1>
        </div>
        <div className="font-mono text-xs text-[#35586A] dark:text-[#A3BBC4]">
          Max {maxChars.toLocaleString()} chars / request
        </div>
      </div>

      {/* Controls Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white dark:bg-[#203746] p-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={sourceLang}
            onChange={(e) => setSourceLang(e.target.value)}
            aria-label="Source language"
            className="rounded-xl bg-[#E1EAEB] dark:bg-[#101C25] px-3.5 py-2 text-sm font-medium text-[#101C25] dark:text-[#E1EAEB] outline-none"
          >
            <option value="auto">Auto-Detect</option>
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.name} ({l.nativeName})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleSwapLanguages}
            disabled={sourceLang === "auto"}
            aria-label="Swap languages"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E1EAEB] dark:bg-[#101C25] text-[#203746] dark:text-[#E1EAEB] disabled:opacity-40 hover:bg-[#35586A] hover:text-[#E1EAEB] transition-colors cursor-pointer"
          >
            <ArrowLeftRight className="h-4 w-4" />
          </button>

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
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs text-[#35586A] dark:text-[#A3BBC4]">
            Tone
          </span>
          <select
            value={tone}
            onChange={(e) => setTone(e.target.value)}
            aria-label="Tone selector"
            className="rounded-xl bg-[#E1EAEB] dark:bg-[#101C25] px-3.5 py-2 text-sm font-medium text-[#101C25] dark:text-[#E1EAEB] outline-none"
          >
            {TONES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Side-by-side Input / Output Panels */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Input Panel */}
        <div className="flex flex-col justify-between rounded-3xl bg-white dark:bg-[#203746] p-5">
          <div>
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-xs uppercase tracking-wider text-[#63899A]">
                Source {sourceRtl ? "(RTL)" : ""}
              </span>
              {inputText && (
                <button
                  type="button"
                  onClick={() => {
                    setInputText("");
                    setOutputText("");
                    setError(null);
                  }}
                  aria-label="Clear input"
                  className="rounded-full p-1 text-[#35586A] dark:text-[#A3BBC4] hover:bg-[#E1EAEB] dark:hover:bg-[#101C25] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <textarea
              dir={sourceRtl ? "rtl" : "ltr"}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              rows={9}
              placeholder="Enter text to translate, correct, rewrite, or summarize..."
              className="w-full resize-none rounded-2xl bg-[#E1EAEB] dark:bg-[#101C25] p-4 text-base leading-relaxed text-[#101C25] dark:text-[#E1EAEB] placeholder:text-[#35586A]/60 dark:placeholder:text-[#A3BBC4]/60 outline-none"
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleVoiceToggle}
                aria-label="Live voice-to-voice translation"
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  isRecording
                    ? "bg-[#63899A] text-[#E1EAEB] animate-pulse"
                    : "bg-[#E1EAEB] dark:bg-[#101C25] text-[#203746] dark:text-[#E1EAEB] hover:bg-[#35586A] hover:text-[#E1EAEB]"
                }`}
              >
                {isRecording ? (
                  <>
                    <MicOff className="h-4 w-4" />
                    Listening...
                  </>
                ) : (
                  <>
                    <Mic className="h-4 w-4" />
                    Voice Input
                  </>
                )}
              </button>

              <span
                className={`font-mono text-xs ${
                  inputText.length > maxChars
                    ? "text-[#101C25] dark:text-[#E1EAEB] font-semibold"
                    : "text-[#35586A] dark:text-[#A3BBC4]"
                }`}
              >
                {inputText.length} / {maxChars}
              </span>
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={() => void runTranslation()}
              className="inline-flex items-center gap-2 rounded-full bg-[#203746] dark:bg-[#35586A] px-5 py-2.5 text-sm font-medium text-[#E1EAEB] hover:bg-[#35586A] dark:hover:bg-[#63899A] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Run {MODES.find((m) => m.id === mode)?.label}
                </>
              )}
            </button>
          </div>
        </div>

        {/* Output Panel */}
        <div className="flex flex-col justify-between rounded-3xl bg-white dark:bg-[#203746] p-5">
          <div>
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-xs uppercase tracking-wider text-[#63899A]">
                Output {targetRtl ? "(RTL)" : ""}
              </span>
              {outputText && (
                <button
                  type="button"
                  onClick={() => speakText(outputText, targetLang)}
                  aria-label="Play translated audio"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#E1EAEB] dark:bg-[#101C25] px-3 py-1 text-xs font-medium text-[#203746] dark:text-[#E1EAEB] hover:bg-[#35586A] hover:text-[#E1EAEB] transition-colors cursor-pointer"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  Speak
                </button>
              )}
            </div>

            <div
              dir={targetRtl ? "rtl" : "ltr"}
              className="min-h-[234px] whitespace-pre-wrap rounded-2xl bg-[#E1EAEB] dark:bg-[#101C25] p-4 text-base leading-relaxed text-[#101C25] dark:text-[#E1EAEB]"
            >
              {outputText ? (
                outputText
              ) : (
                <span className="text-[#35586A]/60 dark:text-[#A3BBC4]/60">
                  Translated output will appear here.
                </span>
              )}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                disabled={!outputText}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#E1EAEB] dark:bg-[#101C25] px-3.5 py-2 text-xs font-medium text-[#203746] dark:text-[#E1EAEB] disabled:opacity-40 hover:bg-[#35586A] hover:text-[#E1EAEB] transition-colors cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied" : "Copy"}
              </button>

              <button
                type="button"
                onClick={handleShare}
                disabled={!outputText}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#E1EAEB] dark:bg-[#101C25] px-3.5 py-2 text-xs font-medium text-[#203746] dark:text-[#E1EAEB] disabled:opacity-40 hover:bg-[#35586A] hover:text-[#E1EAEB] transition-colors cursor-pointer"
              >
                <Share2 className="h-3.5 w-3.5" />
                {shared ? "Shared" : "Share"}
              </button>

              <button
                type="button"
                onClick={handleToggleFavorite}
                disabled={!outputText}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium disabled:opacity-40 transition-colors cursor-pointer ${
                  isFavorite
                    ? "bg-[#63899A] text-[#E1EAEB]"
                    : "bg-[#E1EAEB] dark:bg-[#101C25] text-[#203746] dark:text-[#E1EAEB] hover:bg-[#35586A] hover:text-[#E1EAEB]"
                }`}
              >
                <Bookmark className="h-3.5 w-3.5" />
                {isFavorite ? "Saved" : "Save to Favourites"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {(error || voiceNote) && (
        <div className="mt-4 rounded-2xl bg-[#203746] px-4 py-3 text-sm text-[#E1EAEB]">
          {error || voiceNote}
        </div>
      )}

      {/* Animated Underline Mode Tabs */}
      <div className="mt-6 rounded-3xl bg-white dark:bg-[#203746] p-5">
        <div className="flex flex-wrap items-center gap-6 border-b border-[#A3BBC4]/40 dark:border-[#35586A] pb-3">
          {MODES.map((m) => {
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`relative pb-2 text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? "text-[#101C25] dark:text-[#E1EAEB]"
                    : "text-[#35586A] dark:text-[#A3BBC4] hover:text-[#101C25] dark:hover:text-[#E1EAEB]"
                }`}
              >
                {m.label}
                {active && (
                  <motion.span
                    layoutId="oris-mode-underline"
                    className="absolute bottom-[-13px] left-0 right-0 h-0.5 rounded-full bg-[#63899A]"
                  />
                )}
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-sm text-[#35586A] dark:text-[#A3BBC4]">
          {MODES.find((m) => m.id === mode)?.description}
        </p>
      </div>
    </PageTransition>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Globe,
  Mic,
  FileText,
  Shield,
  Sparkles,
  User,
  Compass,
  RotateCcw,
} from "lucide-react";
import { IntroPreloader } from "@/components/intro-preloader";
import { LANGUAGES } from "@/lib/constants";

interface RoleSelectionHomeProps {
  userRole: string | null;
  userEmail: string | null;
}

export function RoleSelectionHome({
  userRole,
  userEmail,
}: RoleSelectionHomeProps) {
  const router = useRouter();
  const [showPreloader, setShowPreloader] = useState(false);
  const [ready, setReady] = useState(false);
  const [quickText, setQuickText] = useState("");
  const [quickTarget, setQuickTarget] = useState("es");

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const seen = window.sessionStorage.getItem("oris-intro-seen");
      if (!seen) {
        setShowPreloader(true);
      }
      setReady(true);
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const handlePreloaderComplete = () => {
    window.sessionStorage.setItem("oris-intro-seen", "1");
    setShowPreloader(false);
  };

  const handleReplayIntro = () => {
    window.sessionStorage.removeItem("oris-intro-seen");
    setShowPreloader(true);
  };

  const handleQuickTranslate = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (quickText.trim()) params.set("text", quickText.trim());
    params.set("to", quickTarget);
    router.push(`/translator?${params.toString()}`);
  };

  const roles = [
    {
      id: "guest",
      title: "Guest",
      badge: "Instant Access",
      description:
        "Launch the translator immediately with daily guest quota, live voice, and zero signup.",
      href: "/translator",
      icon: Compass,
      cta: "Open Translator",
    },
    {
      id: "user",
      title: "Free User",
      badge: "Saved History",
      description:
        "Create a free account for saved translation history, favourites, and higher daily limits.",
      href: userEmail ? "/dashboard" : "/signup",
      icon: User,
      cta: userEmail ? "Go to Dashboard" : "Sign up / Log in",
    },
    {
      id: "premium",
      title: "Premium User",
      badge: "Test Mode",
      description:
        "Unlock Document & Image scan translation, 12,000-character input, and priority workspace limits.",
      href:
        userRole === "premium" || userRole === "admin"
          ? "/translator"
          : "/pricing",
      icon: Sparkles,
      cta:
        userRole === "premium" || userRole === "admin"
          ? "Launch Workspace"
          : "Explore Premium",
    },
    {
      id: "admin",
      title: "Admin",
      badge: "Role-Gated",
      description:
        "Manage platform users, plans, test-mode payments, FAQs, messages, and usage analytics.",
      href: userRole === "admin" ? "/admin" : "/login?next=/admin",
      icon: Shield,
      cta: userRole === "admin" ? "Open Admin Portal" : "Admin Sign in",
    },
  ];

  return (
    <>
      {ready && showPreloader && (
        <IntroPreloader onComplete={handlePreloaderComplete} />
      )}

      <div className="mx-auto w-full max-w-6xl px-4 pt-10 pb-8">
        {/* Hero Editorial Header */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="mb-10 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end"
        >
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-white dark:bg-[#203746] px-3.5 py-1.5 text-xs font-medium text-[#35586A] dark:text-[#A3BBC4]">
              <span className="h-2 w-2 rounded-full bg-[#63899A]" />
              Multilingual AI Translation Workspace
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl leading-[1.08] tracking-tight text-[#101C25] dark:text-[#E1EAEB]">
              Choose your entry into{" "}
              <span className="italic text-[#35586A] dark:text-[#A3BBC4]">
                oris.
              </span>
            </h1>
            <p className="text-base leading-relaxed text-[#35586A] dark:text-[#A3BBC4]">
              Precision text translation, live voice-to-voice dialogue, and multimodal document scanning in one calm workspace.
            </p>
          </div>

          <button
            type="button"
            onClick={handleReplayIntro}
            className="inline-flex items-center gap-2 rounded-full bg-white dark:bg-[#203746] px-4 py-2 text-xs font-medium text-[#203746] dark:text-[#E1EAEB] hover:bg-[#35586A] hover:text-[#E1EAEB] transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Replay 5s intro
          </button>
        </motion.section>

        {/* Step 2: Role Selection Dashboard */}
        <section aria-label="Role selection" className="mb-12">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {roles.map((role, idx) => {
              const Icon = role.icon;
              return (
                <motion.div
                  key={role.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, delay: idx * 0.05 }}
                  whileHover={{ y: -4 }}
                >
                  <Link
                    href={role.href}
                    className="group flex h-full flex-col justify-between rounded-3xl bg-white dark:bg-[#203746] p-6 transition-colors hover:bg-[#F3F7F7] dark:hover:bg-[#35586A]"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E1EAEB] dark:bg-[#101C25] text-[#203746] dark:text-[#E1EAEB] group-hover:bg-[#203746] group-hover:text-[#E1EAEB] dark:group-hover:bg-[#63899A] transition-colors">
                          <Icon className="h-5 w-5" />
                        </div>
                        <span className="rounded-full bg-[#E1EAEB] dark:bg-[#101C25] px-3 py-1 font-mono text-[11px] font-medium text-[#35586A] dark:text-[#A3BBC4]">
                          {role.badge}
                        </span>
                      </div>

                      <div>
                        <h2 className="text-lg font-semibold text-[#101C25] dark:text-[#E1EAEB]">
                          {role.title}
                        </h2>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#35586A] dark:text-[#A3BBC4] dark:group-hover:text-[#E1EAEB]">
                          {role.description}
                        </p>
                      </div>
                    </div>

                    <div className="mt-6 flex items-center justify-between pt-4 border-t border-[#A3BBC4]/30 dark:border-[#35586A] text-sm font-medium text-[#203746] dark:text-[#E1EAEB]">
                      <span>{role.cta}</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* Quick Translator Box & Capabilities */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleQuickTranslate}
            className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#203746] p-6 md:p-8 flex flex-col justify-between gap-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-[#63899A]">
                  Quick Launch
                </p>
                <h2 className="mt-1 font-serif text-2xl text-[#101C25] dark:text-[#E1EAEB]">
                  Start translating in seconds
                </h2>
              </div>

              <select
                value={quickTarget}
                onChange={(e) => setQuickTarget(e.target.value)}
                aria-label="Target language"
                className="rounded-xl bg-[#E1EAEB] dark:bg-[#101C25] px-3.5 py-2 text-sm font-medium text-[#101C25] dark:text-[#E1EAEB] outline-none"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.name} ({lang.nativeName})
                  </option>
                ))}
              </select>
            </div>

            <textarea
              value={quickText}
              onChange={(e) => setQuickText(e.target.value)}
              rows={4}
              placeholder="Type or paste a sentence to open directly in the workspace..."
              className="w-full resize-none rounded-2xl bg-[#E1EAEB] dark:bg-[#101C25] p-4 text-sm text-[#101C25] dark:text-[#E1EAEB] placeholder:text-[#35586A]/60 dark:placeholder:text-[#A3BBC4]/60 outline-none"
            />

            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-[#35586A] dark:text-[#A3BBC4]">
                {quickText.length} chars
              </span>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-full bg-[#203746] dark:bg-[#35586A] px-5 py-2.5 text-sm font-medium text-[#E1EAEB] hover:bg-[#35586A] dark:hover:bg-[#63899A] transition-colors cursor-pointer"
              >
                Translate in Workspace
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>

          <div className="lg:col-span-5 grid grid-cols-1 gap-4">
            <div className="rounded-3xl bg-white dark:bg-[#203746] p-6 flex items-start gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#E1EAEB] dark:bg-[#101C25] text-[#63899A]">
                <Mic className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-[#101C25] dark:text-[#E1EAEB]">
                  Live Voice-to-Voice
                </h3>
                <p className="mt-1 text-sm text-[#35586A] dark:text-[#A3BBC4]">
                  Speak naturally in your source language and hear the translated output spoken back automatically.
                </p>
              </div>
            </div>

            <div className="rounded-3xl bg-white dark:bg-[#203746] p-6 flex items-start gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#E1EAEB] dark:bg-[#101C25] text-[#63899A]">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-[#101C25] dark:text-[#E1EAEB]">
                  Document & Image Scan
                </h3>
                <p className="mt-1 text-sm text-[#35586A] dark:text-[#A3BBC4]">
                  Extract and translate text from JPG, PNG, WEBP, PDF, and TXT files side-by-side.
                </p>
              </div>
            </div>

            <div className="rounded-3xl bg-white dark:bg-[#203746] p-6 flex items-start gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#E1EAEB] dark:bg-[#101C25] text-[#63899A]">
                <Globe className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-[#101C25] dark:text-[#E1EAEB]">
                  Automatic RTL & Local Time
                </h3>
                <p className="mt-1 text-sm text-[#35586A] dark:text-[#A3BBC4]">
                  Seamless right-to-left layout for Urdu, Arabic, Persian, and Hebrew with localized timestamps.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}

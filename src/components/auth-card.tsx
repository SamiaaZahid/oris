"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, ArrowRight } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { PageTransition } from "@/components/page-transition";
import { OrisLogo } from "@/components/oris-logo";

export function AuthCard({
  mode,
  nextPath = "/dashboard",
}: {
  mode: "login" | "signup" | "forgot";
  nextPath?: string;
}) {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (!isSupabaseConfigured()) {
      setError(
        "Supabase environment variables are not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local."
      );
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();

      if (mode === "login") {
        const { error: signInErr } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInErr) throw signInErr;
        router.push(nextPath);
        router.refresh();
      } else if (mode === "signup") {
        const { error: signUpErr } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName },
          },
        });
        if (signUpErr) throw signUpErr;
        setMessage(
          "Account created. Check your email for confirmation or sign in if email confirmation is disabled."
        );
      } else {
        const { error: resetErr } = await supabase.auth.resetPasswordForEmail(
          email,
          {
            redirectTo: `${window.location.origin}/login`,
          }
        );
        if (resetErr) throw resetErr;
        setMessage("Password reset instructions have been sent to your email.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageTransition className="mx-auto flex w-full max-w-md flex-col justify-center px-4 py-14">
      <div className="rounded-3xl bg-white dark:bg-[#203746] p-8 space-y-6">
        <div className="space-y-2">
          <OrisLogo size="md" />
          <h1 className="pt-2 font-serif text-3xl text-[#101C25] dark:text-[#E1EAEB]">
            {mode === "login"
              ? "Welcome back"
              : mode === "signup"
              ? "Create your account"
              : "Reset password"}
          </h1>
          <p className="text-sm text-[#35586A] dark:text-[#A3BBC4]">
            {mode === "login"
              ? "Sign in to access your translation history and workspace."
              : mode === "signup"
              ? "Start with a free account and upgrade anytime in test mode."
              : "Enter your email to receive a password reset link."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "signup" && (
            <div className="space-y-1.5">
              <label className="font-mono text-xs text-[#35586A] dark:text-[#A3BBC4]">
                Full Name
              </label>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ada Lovelace"
                className="w-full rounded-xl bg-[#E1EAEB] dark:bg-[#101C25] px-4 py-2.5 text-sm outline-none"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label className="font-mono text-xs text-[#35586A] dark:text-[#A3BBC4]">
              Email
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl bg-[#E1EAEB] dark:bg-[#101C25] px-4 py-2.5 text-sm outline-none"
            />
          </div>

          {mode !== "forgot" && (
            <div className="space-y-1.5">
              <label className="font-mono text-xs text-[#35586A] dark:text-[#A3BBC4]">
                Password
              </label>
              <input
                required
                type="password"
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl bg-[#E1EAEB] dark:bg-[#101C25] px-4 py-2.5 text-sm outline-none"
              />
            </div>
          )}

          {error && (
            <div className="rounded-xl bg-[#203746] dark:bg-[#101C25] px-4 py-2.5 text-xs text-[#E1EAEB]">
              {error}
            </div>
          )}

          {message && (
            <div className="rounded-xl bg-[#35586A] px-4 py-2.5 text-xs text-[#E1EAEB]">
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#203746] dark:bg-[#35586A] px-5 py-2.5 text-sm font-medium text-[#E1EAEB] hover:bg-[#35586A] dark:hover:bg-[#63899A] disabled:opacity-50 transition-colors cursor-pointer"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <span>
                  {mode === "login"
                    ? "Sign in"
                    : mode === "signup"
                    ? "Create Account"
                    : "Send Reset Link"}
                </span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#A3BBC4]/40 dark:border-[#35586A] pt-4 text-xs text-[#35586A] dark:text-[#A3BBC4]">
          {mode === "login" ? (
            <>
              <Link href="/signup" className="hover:text-[#101C25] dark:hover:text-[#E1EAEB]">
                Create account
              </Link>
              <Link
                href="/forgot-password"
                className="hover:text-[#101C25] dark:hover:text-[#E1EAEB]"
              >
                Forgot password?
              </Link>
            </>
          ) : (
            <Link href="/login" className="hover:text-[#101C25] dark:hover:text-[#E1EAEB]">
              Already have an account? Sign in
            </Link>
          )}
        </div>
      </div>
    </PageTransition>
  );
}

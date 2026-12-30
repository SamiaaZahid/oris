"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bookmark,
  CreditCard,
  History,
  LayoutDashboard,
  Loader2,
  LogOut,
  Search,
  Settings,
  Trash2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { LANGUAGES, TONES, isRtlLanguage } from "@/lib/constants";
import { useTheme } from "@/components/theme-provider";
import { PageTransition } from "@/components/page-transition";
import type { UserProfile } from "@/lib/auth-helpers";

interface TranslationRow {
  id: string;
  source_lang: string;
  target_lang: string;
  tone: string;
  mode: string;
  input_text: string;
  output_text: string;
  is_favorite: boolean;
  created_at: string;
}

interface PaymentRow {
  id: string;
  plan_id: string;
  amount: number;
  currency: string;
  status: string;
  mode: string;
  created_at: string;
}

type TabId = "overview" | "history" | "settings" | "billing";

function formatLocalDate(iso: string) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
}

export function DashboardClient({
  profile,
  plan,
  todayCount,
  initialTranslations,
  payments,
}: {
  profile: UserProfile;
  plan: { name: string; daily_limit: number; max_chars: number };
  todayCount: number;
  initialTranslations: TranslationRow[];
  payments: PaymentRow[];
}) {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [tab, setTab] = useState<TabId>("overview");
  const [translations, setTranslations] =
    useState<TranslationRow[]>(initialTranslations);
  const [searchQuery, setSearchQuery] = useState("");
  const [favOnly, setFavOnly] = useState(false);

  const [fullName, setFullName] = useState(profile.full_name || "");
  const [defaultLang, setDefaultLang] = useState(profile.default_lang || "es");
  const [defaultTone, setDefaultTone] = useState(
    profile.default_tone || "Standard"
  );
  const [newPassword, setNewPassword] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [billingLoading, setBillingLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const usagePct = Math.min(
    100,
    Math.round((todayCount / Math.max(1, plan.daily_limit)) * 100)
  );
  const remaining = Math.max(0, plan.daily_limit - todayCount);

  const filteredTranslations = translations.filter((item) => {
    if (favOnly && !item.is_favorite) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        item.input_text.toLowerCase().includes(q) ||
        item.output_text.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleToggleFavorite = async (id: string, current: boolean) => {
    setTranslations((prev) =>
      prev.map((t) => (t.id === id ? { ...t, is_favorite: !current } : t))
    );
    await fetch("/api/translations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, is_favorite: !current }),
    });
  };

  const handleDeleteTranslation = async (id: string) => {
    setTranslations((prev) => prev.filter((t) => t.id !== id));
    await fetch(`/api/translations?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setNotice(null);

    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          default_lang: defaultLang,
          default_tone: defaultTone,
          theme,
        }),
      });
      if (!res.ok) throw new Error("Failed to save settings.");

      if (newPassword.trim().length >= 6) {
        const supabase = createClient();
        const { error: pwErr } = await supabase.auth.updateUser({
          password: newPassword.trim(),
        });
        if (pwErr) throw pwErr;
        setNewPassword("");
      }

      setNotice("Profile and preferences saved.");
      router.refresh();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Could not save profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSubscriptionAction = async (action: "upgrade" | "cancel") => {
    setBillingLoading(true);
    setNotice(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, planId: "premium" }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) throw new Error(data.error || "Action failed.");
      setNotice(data.message || "Plan updated.");
      router.refresh();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Action failed.");
    } finally {
      setBillingLoading(false);
    }
  };

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  const navItems: { id: TabId; label: string; icon: React.ElementType }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "history", label: "History & Saved", icon: History },
    { id: "settings", label: "Profile & Settings", icon: Settings },
    { id: "billing", label: "Plan & Billing", icon: CreditCard },
  ];

  return (
    <PageTransition className="mx-auto w-full max-w-6xl px-4 pt-8 pb-12">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Sidebar */}
        <aside className="lg:col-span-3 space-y-4">
          <div className="rounded-3xl bg-white dark:bg-[#203746] p-5 space-y-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-[#63899A]">
                {profile.role} account
              </p>
              <h2 className="mt-1 truncate font-semibold text-[#101C25] dark:text-[#E1EAEB]">
                {profile.full_name || profile.email}
              </h2>
              <p className="truncate font-mono text-xs text-[#35586A] dark:text-[#A3BBC4]">
                {profile.email}
              </p>
            </div>

            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                      active
                        ? "bg-[#203746] dark:bg-[#35586A] text-[#E1EAEB]"
                        : "text-[#203746] dark:text-[#A3BBC4] hover:bg-[#E1EAEB] dark:hover:bg-[#101C25]"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </button>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={handleSignOut}
              className="flex w-full items-center gap-2.5 rounded-xl bg-[#E1EAEB] dark:bg-[#101C25] px-3.5 py-2.5 text-sm font-medium text-[#203746] dark:text-[#E1EAEB] hover:bg-[#35586A] hover:text-[#E1EAEB] transition-colors cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-9 space-y-6">
          {notice && (
            <div className="rounded-2xl bg-[#203746] px-5 py-3 text-sm text-[#E1EAEB]">
              {notice}
            </div>
          )}

          {tab === "overview" && (
            <div className="space-y-6">
              <div className="rounded-3xl bg-white dark:bg-[#203746] p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-xs uppercase tracking-wider text-[#63899A]">
                      Daily Usage &middot; {plan.name} Plan
                    </p>
                    <h1 className="mt-1 font-serif text-3xl text-[#101C25] dark:text-[#E1EAEB]">
                      {remaining} translations remaining today
                    </h1>
                  </div>
                  <span className="font-mono text-sm text-[#35586A] dark:text-[#A3BBC4]">
                    {todayCount} / {plan.daily_limit}
                  </span>
                </div>

                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#E1EAEB] dark:bg-[#101C25]">
                  <div
                    className="h-full rounded-full bg-[#63899A] transition-all"
                    style={{ width: `${usagePct}%` }}
                  />
                </div>
              </div>

              <div className="rounded-3xl bg-white dark:bg-[#203746] p-6 space-y-4">
                <h2 className="font-serif text-2xl text-[#101C25] dark:text-[#E1EAEB]">
                  Recent Translations
                </h2>
                {translations.length === 0 ? (
                  <p className="text-sm text-[#35586A] dark:text-[#A3BBC4]">
                    No saved translations yet. Open the Translator to get started.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {translations.slice(0, 5).map((t) => (
                      <div
                        key={t.id}
                        className="rounded-2xl bg-[#E1EAEB] dark:bg-[#101C25] p-4 space-y-2"
                      >
                        <div className="flex items-center justify-between font-mono text-xs text-[#63899A]">
                          <span>
                            {t.source_lang} &rarr; {t.target_lang} &middot; {t.mode}
                          </span>
                          <span>{formatLocalDate(t.created_at)}</span>
                        </div>
                        <p className="text-sm text-[#35586A] dark:text-[#A3BBC4] line-clamp-1">
                          {t.input_text}
                        </p>
                        <p
                          dir={isRtlLanguage(t.target_lang) ? "rtl" : "ltr"}
                          className="text-sm font-medium text-[#101C25] dark:text-[#E1EAEB] line-clamp-2"
                        >
                          {t.output_text}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === "history" && (
            <div className="rounded-3xl bg-white dark:bg-[#203746] p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="font-serif text-3xl text-[#101C25] dark:text-[#E1EAEB]">
                  Translation History
                </h1>
                <button
                  type="button"
                  onClick={() => setFavOnly((p) => !p)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    favOnly
                      ? "bg-[#63899A] text-[#E1EAEB]"
                      : "bg-[#E1EAEB] dark:bg-[#101C25] text-[#203746] dark:text-[#E1EAEB]"
                  }`}
                >
                  <Bookmark className="h-3.5 w-3.5" />
                  Favourites Only
                </button>
              </div>

              <div className="flex items-center gap-2 rounded-2xl bg-[#E1EAEB] dark:bg-[#101C25] px-4 py-2.5">
                <Search className="h-4 w-4 text-[#63899A]" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search source or translated text..."
                  className="w-full bg-transparent text-sm outline-none"
                />
              </div>

              <div className="space-y-3">
                {filteredTranslations.length === 0 ? (
                  <p className="text-sm text-[#35586A] dark:text-[#A3BBC4]">
                    No matching translations found.
                  </p>
                ) : (
                  filteredTranslations.map((t) => (
                    <div
                      key={t.id}
                      className="rounded-2xl bg-[#E1EAEB] dark:bg-[#101C25] p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs text-[#63899A]">
                          {t.source_lang} &rarr; {t.target_lang} &middot; {t.tone} &middot;{" "}
                          {formatLocalDate(t.created_at)}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              void handleToggleFavorite(t.id, t.is_favorite)
                            }
                            aria-label="Toggle favourite"
                            className={`rounded-full p-1.5 cursor-pointer ${
                              t.is_favorite
                                ? "bg-[#63899A] text-[#E1EAEB]"
                                : "text-[#35586A] dark:text-[#A3BBC4]"
                            }`}
                          >
                            <Bookmark className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteTranslation(t.id)}
                            aria-label="Delete translation"
                            className="rounded-full p-1.5 text-[#35586A] dark:text-[#A3BBC4] hover:text-[#101C25] dark:hover:text-[#E1EAEB] cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="text-sm text-[#35586A] dark:text-[#A3BBC4]">
                        {t.input_text}
                      </p>
                      <p
                        dir={isRtlLanguage(t.target_lang) ? "rtl" : "ltr"}
                        className="text-sm font-medium text-[#101C25] dark:text-[#E1EAEB]"
                      >
                        {t.output_text}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {tab === "settings" && (
            <form
              onSubmit={handleSaveProfile}
              className="rounded-3xl bg-white dark:bg-[#203746] p-6 space-y-5"
            >
              <h1 className="font-serif text-3xl text-[#101C25] dark:text-[#E1EAEB]">
                Profile &amp; Settings
              </h1>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="font-mono text-xs text-[#35586A] dark:text-[#A3BBC4]">
                    Full Name
                  </label>
                  <input
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded-xl bg-[#E1EAEB] dark:bg-[#101C25] px-4 py-2.5 text-sm outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-mono text-xs text-[#35586A] dark:text-[#A3BBC4]">
                    Default Target Language
                  </label>
                  <select
                    value={defaultLang}
                    onChange={(e) => setDefaultLang(e.target.value)}
                    className="w-full rounded-xl bg-[#E1EAEB] dark:bg-[#101C25] px-4 py-2.5 text-sm outline-none"
                  >
                    {LANGUAGES.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.name} ({l.nativeName})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="font-mono text-xs text-[#35586A] dark:text-[#A3BBC4]">
                    Default Tone
                  </label>
                  <select
                    value={defaultTone}
                    onChange={(e) => setDefaultTone(e.target.value)}
                    className="w-full rounded-xl bg-[#E1EAEB] dark:bg-[#101C25] px-4 py-2.5 text-sm outline-none"
                  >
                    {TONES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="font-mono text-xs text-[#35586A] dark:text-[#A3BBC4]">
                    Theme Preference
                  </label>
                  <select
                    value={theme}
                    onChange={(e) =>
                      setTheme(e.target.value as "light" | "dark")
                    }
                    className="w-full rounded-xl bg-[#E1EAEB] dark:bg-[#101C25] px-4 py-2.5 text-sm outline-none"
                  >
                    <option value="light">Light (Pale Frost)</option>
                    <option value="dark">Dark (Obsidian Navy)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="font-mono text-xs text-[#35586A] dark:text-[#A3BBC4]">
                  New Password (optional, min 6 chars)
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Leave blank to keep current password"
                  className="w-full rounded-xl bg-[#E1EAEB] dark:bg-[#101C25] px-4 py-2.5 text-sm outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="inline-flex items-center gap-2 rounded-full bg-[#203746] dark:bg-[#35586A] px-6 py-2.5 text-sm font-medium text-[#E1EAEB] cursor-pointer"
              >
                {savingProfile && <Loader2 className="h-4 w-4 animate-spin" />}
                Save Changes
              </button>
            </form>
          )}

          {tab === "billing" && (
            <div className="space-y-6">
              <div className="rounded-3xl bg-white dark:bg-[#203746] p-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-mono text-xs uppercase tracking-wider text-[#63899A]">
                    Current Plan (Test Mode)
                  </p>
                  <h1 className="mt-1 font-serif text-3xl text-[#101C25] dark:text-[#E1EAEB]">
                    {plan.name}
                  </h1>
                </div>

                {profile.role === "user" ? (
                  <button
                    type="button"
                    disabled={billingLoading}
                    onClick={() => void handleSubscriptionAction("upgrade")}
                    className="rounded-full bg-[#63899A] px-5 py-2.5 text-sm font-medium text-[#E1EAEB] hover:bg-[#35586A] transition-colors cursor-pointer"
                  >
                    {billingLoading ? "Processing..." : "Upgrade to Premium (Test Mode)"}
                  </button>
                ) : profile.role === "premium" ? (
                  <button
                    type="button"
                    disabled={billingLoading}
                    onClick={() => void handleSubscriptionAction("cancel")}
                    className="rounded-full bg-[#E1EAEB] dark:bg-[#101C25] px-5 py-2.5 text-sm font-medium text-[#203746] dark:text-[#E1EAEB] cursor-pointer"
                  >
                    {billingLoading ? "Processing..." : "Cancel Test Subscription"}
                  </button>
                ) : null}
              </div>

              <div className="rounded-3xl bg-white dark:bg-[#203746] p-6 space-y-4">
                <h2 className="font-serif text-2xl text-[#101C25] dark:text-[#E1EAEB]">
                  Billing Records
                </h2>
                {payments.length === 0 ? (
                  <p className="text-sm text-[#35586A] dark:text-[#A3BBC4]">
                    No test-mode billing records yet.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-[#A3BBC4]/40 dark:border-[#35586A] font-mono text-xs text-[#63899A]">
                        <tr>
                          <th className="py-2 pr-4">Date</th>
                          <th className="py-2 pr-4">Plan</th>
                          <th className="py-2 pr-4">Amount</th>
                          <th className="py-2 pr-4">Mode</th>
                          <th className="py-2">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#A3BBC4]/20 dark:divide-[#35586A]">
                        {payments.map((p) => (
                          <tr key={p.id}>
                            <td className="py-2.5 pr-4 font-mono text-xs">
                              {formatLocalDate(p.created_at)}
                            </td>
                            <td className="py-2.5 pr-4 capitalize">{p.plan_id}</td>
                            <td className="py-2.5 pr-4 font-mono">
                              ${Number(p.amount).toFixed(2)} {p.currency}
                            </td>
                            <td className="py-2.5 pr-4 font-mono text-xs">{p.mode}</td>
                            <td className="py-2.5 font-mono text-xs text-[#63899A]">
                              {p.status}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}

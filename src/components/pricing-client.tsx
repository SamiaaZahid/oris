"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Loader2, ShieldCheck } from "lucide-react";
import { PageTransition } from "@/components/page-transition";

interface PlanRow {
  id: string;
  name: string;
  daily_limit: number;
  max_chars: number;
  can_upload_files: boolean;
  price_monthly: number;
}

export function PricingClient({
  plans,
  currentRole,
  isAuthenticated,
}: {
  plans: PlanRow[];
  currentRole: string | null;
  isAuthenticated: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const handleTestCheckout = async () => {
    if (!isAuthenticated) {
      router.push("/login?next=/pricing");
      return;
    }

    setLoading(true);
    setStatusMsg(null);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "upgrade", planId: "premium" }),
      });

      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Checkout failed.");
      }

      setStatusMsg(data.message || "Upgraded to Premium in test mode.");
      router.refresh();
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : "Checkout failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageTransition className="mx-auto w-full max-w-6xl px-4 pt-10 pb-12">
      <div className="mb-10 max-w-2xl space-y-3">
        <p className="font-mono text-xs uppercase tracking-wider text-[#63899A]">
          Plans &amp; Test-Mode Checkout
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl text-[#101C25] dark:text-[#E1EAEB]">
          Simple, transparent tiers
        </h1>
        <p className="text-sm leading-relaxed text-[#35586A] dark:text-[#A3BBC4]">
          All upgrades run strictly in test mode—no real card charges are processed.
        </p>
      </div>

      {statusMsg && (
        <div className="mb-6 flex items-center gap-2 rounded-2xl bg-[#203746] px-5 py-3.5 text-sm text-[#E1EAEB]">
          <ShieldCheck className="h-4 w-4 text-[#63899A]" />
          {statusMsg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {plans.map((plan) => {
          const isPremium = plan.id === "premium";
          const isCurrent =
            (plan.id === "guest" && !isAuthenticated) ||
            (plan.id === "free" && currentRole === "user") ||
            (plan.id === "premium" &&
              (currentRole === "premium" || currentRole === "admin"));

          return (
            <div
              key={plan.id}
              className={`rounded-3xl p-7 flex flex-col justify-between gap-6 ${
                isPremium
                  ? "bg-[#203746] text-[#E1EAEB]"
                  : "bg-white dark:bg-[#203746] text-[#101C25] dark:text-[#E1EAEB]"
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs uppercase tracking-wider text-[#63899A]">
                    {plan.name}
                  </span>
                  {isCurrent && (
                    <span className="rounded-full bg-[#35586A] px-3 py-1 font-mono text-[11px] text-[#E1EAEB]">
                      Current
                    </span>
                  )}
                </div>

                <div className="flex items-baseline gap-1">
                  <span className="font-serif text-4xl">
                    ${Number(plan.price_monthly).toFixed(0)}
                  </span>
                  <span
                    className={`font-mono text-xs ${
                      isPremium
                        ? "text-[#A3BBC4]"
                        : "text-[#35586A] dark:text-[#A3BBC4]"
                    }`}
                  >
                    / month
                  </span>
                </div>

                <ul className="space-y-2.5 pt-2 text-sm">
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-[#63899A] shrink-0" />
                    <span>{plan.daily_limit} translations per day</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-[#63899A] shrink-0" />
                    <span>Up to {plan.max_chars.toLocaleString()} chars / request</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-[#63899A] shrink-0" />
                    <span>Live Voice-to-Voice &amp; RTL support</span>
                  </li>
                  {plan.id !== "guest" && (
                    <li className="flex items-center gap-2.5">
                      <Check className="h-4 w-4 text-[#63899A] shrink-0" />
                      <span>Saved translation history &amp; favourites</span>
                    </li>
                  )}
                  {plan.can_upload_files && (
                    <li className="flex items-center gap-2.5">
                      <Check className="h-4 w-4 text-[#63899A] shrink-0" />
                      <span>Document &amp; Image scan translation</span>
                    </li>
                  )}
                </ul>
              </div>

              {plan.id === "guest" ? (
                <Link
                  href="/translator"
                  className="rounded-full bg-[#E1EAEB] dark:bg-[#101C25] px-5 py-2.5 text-center text-sm font-medium text-[#101C25] dark:text-[#E1EAEB] hover:bg-[#35586A] hover:text-[#E1EAEB] transition-colors"
                >
                  Use as Guest
                </Link>
              ) : plan.id === "free" ? (
                <Link
                  href={isAuthenticated ? "/dashboard" : "/signup"}
                  className="rounded-full bg-[#E1EAEB] dark:bg-[#101C25] px-5 py-2.5 text-center text-sm font-medium text-[#101C25] dark:text-[#E1EAEB] hover:bg-[#35586A] hover:text-[#E1EAEB] transition-colors"
                >
                  {isAuthenticated ? "Open Dashboard" : "Create Free Account"}
                </Link>
              ) : (
                <button
                  type="button"
                  disabled={loading || isCurrent}
                  onClick={handleTestCheckout}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#63899A] px-5 py-2.5 text-sm font-medium text-[#E1EAEB] hover:bg-[#35586A] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Processing Test Checkout...
                    </>
                  ) : isCurrent ? (
                    "Premium Active"
                  ) : (
                    "Upgrade in Test Mode"
                  )}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </PageTransition>
  );
}

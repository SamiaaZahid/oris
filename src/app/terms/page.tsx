import React from "react";
import { PageTransition } from "@/components/page-transition";

export default function TermsPage() {
  return (
    <PageTransition className="mx-auto w-full max-w-4xl px-4 pt-10 pb-12 space-y-6">
      <div className="space-y-2">
        <p className="font-mono text-xs uppercase tracking-wider text-[#63899A]">
          Legal
        </p>
        <h1 className="font-serif text-4xl text-[#101C25] dark:text-[#E1EAEB]">
          Terms of Service
        </h1>
      </div>

      <div className="rounded-3xl bg-white dark:bg-[#203746] p-8 space-y-4 text-sm leading-relaxed text-[#35586A] dark:text-[#A3BBC4]">
        <p>
          By using Oris, you agree to respect daily usage quotas, character limits, and rate limits associated with your tier (Guest, Free, or Premium).
        </p>
        <p>
          Subscription upgrades operate strictly in test mode. No real financial transactions are processed, and test-mode payments are recorded solely for demonstration and quota testing.
        </p>
        <p>
          Automated scraping, abuse of API endpoints, or attempts to bypass role-based access controls may result in account suspension.
        </p>
      </div>
    </PageTransition>
  );
}

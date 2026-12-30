import React from "react";
import { PageTransition } from "@/components/page-transition";

export default function PrivacyPage() {
  return (
    <PageTransition className="mx-auto w-full max-w-4xl px-4 pt-10 pb-12 space-y-6">
      <div className="space-y-2">
        <p className="font-mono text-xs uppercase tracking-wider text-[#63899A]">
          Legal
        </p>
        <h1 className="font-serif text-4xl text-[#101C25] dark:text-[#E1EAEB]">
          Privacy Policy
        </h1>
      </div>

      <div className="rounded-3xl bg-white dark:bg-[#203746] p-8 space-y-4 text-sm leading-relaxed text-[#35586A] dark:text-[#A3BBC4]">
        <p>
          Oris processes translation requests server-side through Next.js API Route Handlers so API credentials are never exposed to client browsers.
        </p>
        <p>
          Guest translations are not persisted to the database. Authenticated users have their translation history stored in Supabase PostgreSQL protected by Row Level Security (RLS), ensuring only the account owner (or authorized platform administrators) can view or delete records.
        </p>
        <p>
          Uploaded documents and images in the Document Scan tool are processed in memory for OCR and translation and are not shared publicly.
        </p>
      </div>
    </PageTransition>
  );
}

import React from "react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { PageTransition } from "@/components/page-transition";

export default async function AboutPage() {
  const supabase = await createServerSupabaseClient();
  let aboutCopy =
    "Oris was built for teams, travelers, and researchers who need fast, context-aware translation without visual clutter.";

  if (supabase) {
    const { data } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", "about_copy")
      .single();
    if (data?.value) {
      aboutCopy = data.value;
    }
  }

  return (
    <PageTransition className="mx-auto w-full max-w-4xl px-4 pt-10 pb-12 space-y-6">
      <div className="space-y-2">
        <p className="font-mono text-xs uppercase tracking-wider text-[#63899A]">
          About Oris
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl text-[#101C25] dark:text-[#E1EAEB]">
          Calm multilingual clarity
        </h1>
      </div>

      <div className="rounded-3xl bg-white dark:bg-[#203746] p-8 space-y-4 text-sm sm:text-base leading-relaxed text-[#35586A] dark:text-[#A3BBC4]">
        <p className="text-[#101C25] dark:text-[#E1EAEB] font-medium">
          {aboutCopy}
        </p>
        <p>
          Powered by Google Gemini models on the server and backed by Supabase PostgreSQL with Row Level Security, Oris separates guest exploration, registered personal workspaces, premium multimodal document scanning, and administrative governance into clean, role-aware experiences.
        </p>
        <p>
          Every interface element follows a monochromatic steel-blue tonal system designed for prolonged reading comfort in both light and dark modes, with automatic right-to-left typography for Urdu, Arabic, Persian, and Hebrew.
        </p>
      </div>
    </PageTransition>
  );
}

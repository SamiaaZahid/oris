import React from "react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { DEFAULT_FAQS } from "@/lib/constants";
import { FaqAccordion } from "@/components/faq-accordion";

export default async function FaqPage() {
  const supabase = await createServerSupabaseClient();
  let faqs = DEFAULT_FAQS;

  if (supabase) {
    const { data } = await supabase
      .from("faqs")
      .select("id, question, answer, sort_order, is_published")
      .eq("is_published", true)
      .order("sort_order", { ascending: true });
    if (data && data.length > 0) {
      faqs = data;
    }
  }

  return <FaqAccordion faqs={faqs} />;
}

"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { PageTransition } from "@/components/page-transition";

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export function FaqAccordion({ faqs }: { faqs: FaqItem[] }) {
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);

  return (
    <PageTransition className="mx-auto w-full max-w-3xl px-4 pt-10 pb-12">
      <div className="mb-8 space-y-2">
        <p className="font-mono text-xs uppercase tracking-wider text-[#63899A]">
          Knowledge Base
        </p>
        <h1 className="font-serif text-4xl text-[#101C25] dark:text-[#E1EAEB]">
          Frequently Asked Questions
        </h1>
        <p className="text-sm text-[#35586A] dark:text-[#A3BBC4]">
          Answers to common questions about Oris tiers, voice translation, and document scanning.
        </p>
      </div>

      <div className="space-y-3">
        {faqs.map((faq) => {
          const isOpen = openId === faq.id;
          return (
            <div
              key={faq.id}
              className="rounded-2xl bg-white dark:bg-[#203746] overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : faq.id)}
                className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left font-medium text-[#101C25] dark:text-[#E1EAEB] cursor-pointer"
              >
                <span>{faq.question}</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[#63899A] transition-transform ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="px-6 pb-5 text-sm leading-relaxed text-[#35586A] dark:text-[#A3BBC4]">
                      {faq.answer}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </PageTransition>
  );
}

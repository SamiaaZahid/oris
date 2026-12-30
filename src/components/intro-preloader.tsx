"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { PRELOADER_GREETINGS } from "@/lib/constants";
import { OrisLogo } from "@/components/oris-logo";

export function IntroPreloader({
  onComplete,
}: {
  onComplete: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => {
        if (prev + 1 >= PRELOADER_GREETINGS.length) {
          clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, 250);

    const finishTimer = setTimeout(() => {
      setExiting(true);
      setTimeout(onComplete, 550);
    }, 5000);

    return () => {
      clearInterval(interval);
      clearTimeout(finishTimer);
    };
  }, [onComplete]);

  const handleSkip = () => {
    setExiting(true);
    setTimeout(onComplete, 450);
  };

  return (
    <AnimatePresence>
      {!exiting ? (
        <motion.div
          key="oris-preloader"
          initial={{ y: 0 }}
          exit={{ y: "-100%" }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-[#101C25] px-6 py-10 text-[#E1EAEB]"
        >
          <div className="flex w-full max-w-5xl items-center justify-between">
            <OrisLogo size="sm" inverted />
            <button
              type="button"
              onClick={handleSkip}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#203746] px-4 py-1.5 text-xs font-medium text-[#A3BBC4] hover:bg-[#35586A] hover:text-[#E1EAEB] transition-colors cursor-pointer"
            >
              Skip intro
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex flex-1 items-center justify-center text-center">
            <div className="flex items-center gap-3">
              <span className="h-2.5 w-2.5 rounded-full bg-[#63899A]" />
              <span className="font-sans text-2xl md:text-3xl font-medium tracking-tight text-[#E1EAEB] min-w-[140px]">
                {PRELOADER_GREETINGS[index]}
              </span>
            </div>
          </div>
        </motion.div>
      ) : (
        <motion.div
          key="oris-curtain-exit"
          initial={{ y: 0 }}
          animate={{ y: "-100%" }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 bg-[#101C25]"
        />
      )}
    </AnimatePresence>
  );
}

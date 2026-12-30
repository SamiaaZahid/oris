import React from "react";
import Link from "next/link";
import { OrisLogo } from "@/components/oris-logo";

export function Footer() {
  return (
    <footer className="mx-auto mt-16 w-full max-w-6xl px-4 pb-10">
      <div className="rounded-3xl bg-white dark:bg-[#203746] p-8 md:p-10">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-xs space-y-3">
            <OrisLogo size="md" />
            <p className="text-sm leading-relaxed text-[#35586A] dark:text-[#A3BBC4]">
              Precision multilingual translation, live voice-to-voice dialogue, and document intelligence.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 text-sm">
            <div className="space-y-2.5">
              <p className="font-mono text-xs uppercase tracking-wider text-[#63899A]">
                Workspace
              </p>
              <ul className="space-y-2 text-[#203746] dark:text-[#E1EAEB]">
                <li>
                  <Link href="/translator" className="hover:text-[#63899A] transition-colors">
                    Translator
                  </Link>
                </li>
                <li>
                  <Link href="/tools" className="hover:text-[#63899A] transition-colors">
                    Document Scan & Phrases
                  </Link>
                </li>
                <li>
                  <Link href="/pricing" className="hover:text-[#63899A] transition-colors">
                    Pricing
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <p className="font-mono text-xs uppercase tracking-wider text-[#63899A]">
                Company
              </p>
              <ul className="space-y-2 text-[#203746] dark:text-[#E1EAEB]">
                <li>
                  <Link href="/about" className="hover:text-[#63899A] transition-colors">
                    About
                  </Link>
                </li>
                <li>
                  <Link href="/faq" className="hover:text-[#63899A] transition-colors">
                    FAQ
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-[#63899A] transition-colors">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <p className="font-mono text-xs uppercase tracking-wider text-[#63899A]">
                Legal
              </p>
              <ul className="space-y-2 text-[#203746] dark:text-[#E1EAEB]">
                <li>
                  <Link href="/privacy" className="hover:text-[#63899A] transition-colors">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-[#63899A] transition-colors">
                    Terms of Service
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-[#A3BBC4]/40 dark:border-[#35586A] pt-6 text-xs text-[#35586A] dark:text-[#A3BBC4] sm:flex-row sm:items-center">
          <p className="font-mono">© {new Date().getFullYear()} Oris. All rights reserved.</p>
          <p className="font-mono">Test-mode billing &middot; Monochromatic Steel-Blue System</p>
        </div>
      </div>
    </footer>
  );
}

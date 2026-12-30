"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, Moon, Sun, X, User, Shield } from "lucide-react";
import { OrisLogo } from "@/components/oris-logo";
import { useTheme } from "@/components/theme-provider";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/translator", label: "Translator" },
  { href: "/tools", label: "Tools" },
  { href: "/pricing", label: "Pricing" },
  { href: "/faq", label: "FAQ" },
];

export function Navbar({
  userRole,
  userEmail,
}: {
  userRole?: string | null;
  userEmail?: string | null;
}) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-4 z-40 mx-auto w-full max-w-6xl px-4">
      <nav
        aria-label="Primary navigation"
        className="flex items-center justify-between rounded-full bg-white dark:bg-[#203746] px-4 py-2.5 shadow-sm transition-colors"
      >
        <Link href="/" className="pl-2 transition-transform hover:scale-[1.02]">
          <OrisLogo size="md" />
        </Link>

        {/* Desktop Pill Links */}
        <div className="hidden md:flex items-center gap-1 rounded-full bg-[#E1EAEB] dark:bg-[#101C25] p-1">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? "text-[#E1EAEB]"
                    : "text-[#203746] dark:text-[#A3BBC4] hover:text-[#101C25] dark:hover:text-[#E1EAEB]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="oris-nav-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-[#203746] dark:bg-[#35586A]"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle light and dark theme"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E1EAEB] dark:bg-[#101C25] text-[#203746] dark:text-[#E1EAEB] hover:bg-[#A3BBC4]/40 dark:hover:bg-[#35586A] transition-colors cursor-pointer"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {userEmail ? (
            <div className="hidden sm:flex items-center gap-2">
              {userRole === "admin" && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#35586A] px-3.5 py-1.5 text-xs font-medium text-[#E1EAEB] hover:bg-[#203746] transition-colors"
                >
                  <Shield className="h-3.5 w-3.5" />
                  Admin
                </Link>
              )}
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#203746] dark:bg-[#35586A] px-4 py-1.5 text-sm font-medium text-[#E1EAEB] hover:bg-[#35586A] dark:hover:bg-[#63899A] transition-colors"
              >
                <User className="h-3.5 w-3.5" />
                Dashboard
              </Link>
            </div>
          ) : (
            <Link
              href="/login"
              className="hidden sm:inline-flex items-center rounded-full bg-[#203746] dark:bg-[#35586A] px-4 py-1.5 text-sm font-medium text-[#E1EAEB] hover:bg-[#35586A] dark:hover:bg-[#63899A] transition-colors"
            >
              Sign in
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle mobile menu"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E1EAEB] dark:bg-[#101C25] text-[#203746] dark:text-[#E1EAEB] md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile Dropdown */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="mt-2 rounded-2xl bg-white dark:bg-[#203746] p-3 shadow-md md:hidden"
          >
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? "bg-[#203746] dark:bg-[#35586A] text-[#E1EAEB]"
                        : "text-[#203746] dark:text-[#E1EAEB] hover:bg-[#E1EAEB] dark:hover:bg-[#101C25]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <div className="my-1 h-px bg-[#A3BBC4]/40 dark:bg-[#35586A]" />
              {userEmail ? (
                <>
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl px-4 py-2.5 text-sm font-medium text-[#203746] dark:text-[#E1EAEB] hover:bg-[#E1EAEB] dark:hover:bg-[#101C25]"
                  >
                    Dashboard
                  </Link>
                  {userRole === "admin" && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-xl px-4 py-2.5 text-sm font-medium text-[#63899A] hover:bg-[#E1EAEB] dark:hover:bg-[#101C25]"
                    >
                      Admin Portal
                    </Link>
                  )}
                </>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl bg-[#203746] dark:bg-[#35586A] px-4 py-2.5 text-center text-sm font-medium text-[#E1EAEB]"
                >
                  Sign in
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

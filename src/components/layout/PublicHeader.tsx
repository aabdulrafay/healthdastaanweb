"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, X } from "lucide-react";
import { useState } from "react";
import { BrandEmblem } from "@/components/ui/brand-emblem";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "./ThemeToggle";

export function PublicHeader() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const navLinkClass = (href: string) =>
    `rounded-full px-4 py-2 transition-all duration-300 ${
      isActive(href)
        ? "bg-[#e2f5f1] text-[#006b5f] shadow-sm dark:bg-[#123b3b] dark:text-[#0ED2B0]"
        : "hover:bg-slate-100 hover:text-[#006b5f] dark:hover:bg-slate-800 dark:hover:text-[#0ED2B0]"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/75 shadow-[0_1px_0_rgba(15,23,42,0.03)] backdrop-blur-xl transition-colors duration-500 dark:border-slate-800/80 dark:bg-[#0b131e]/75">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex items-center gap-3"
          onClick={() => setMobileMenuOpen(false)}
        >
          <BrandEmblem size={38} />
          <div>
            <span className="text-lg font-extrabold tracking-tight text-[#002654] transition-colors group-hover:text-[#00A896] dark:text-white dark:group-hover:text-[#0ED2B0]">
              HealthDastaan
            </span>
            <span className="block text-[10px] font-bold tracking-[0.16em] text-[#00A896] uppercase">
              Connected care infrastructure
            </span>
          </div>
        </Link>
        <nav className="hidden items-center gap-1 rounded-full border border-slate-200/80 bg-white/70 p-1 text-sm font-semibold text-[#434750] shadow-sm md:flex dark:border-slate-700 dark:bg-slate-900/40 dark:text-[#CBD5E1]">
          <Link
            href="/about"
            aria-current={isActive("/about") ? "page" : undefined}
            className={navLinkClass("/about")}
          >
            About
          </Link>
          <Link
            href="/services"
            aria-current={isActive("/services") ? "page" : undefined}
            className={navLinkClass("/services")}
          >
            For care teams
          </Link>
          <Link
            href="/mobile-app"
            aria-current={isActive("/mobile-app") ? "page" : undefined}
            className={navLinkClass("/mobile-app")}
          >
            Mobile app
          </Link>
          <Link
            href="/contact"
            aria-current={isActive("/contact") ? "page" : undefined}
            className={navLinkClass("/contact")}
          >
            Contact
          </Link>
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link href="/login" className="hidden sm:block">
            <Button
              size="sm"
              variant={isActive("/login") ? "secondary" : "default"}
              className="gap-1.5 rounded-full px-4 shadow-lg shadow-[#00A896]/15 transition-transform duration-300 hover:-translate-y-0.5"
            >
              Sign in
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
          <button
            type="button"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="rounded-full border border-slate-200 p-2 text-[#002654] transition-all hover:bg-slate-100 md:hidden dark:border-slate-700 dark:text-white dark:hover:bg-slate-800"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>
      {mobileMenuOpen && (
        <nav className="border-t border-slate-200/70 bg-white/95 px-4 py-3 shadow-lg backdrop-blur-xl md:hidden dark:border-slate-800 dark:bg-[#0b131e]/95">
          <div className="mx-auto flex max-w-7xl flex-col gap-1 text-sm font-semibold">
            {[
              ["/about", "About"],
              ["/services", "For care teams"],
              ["/mobile-app", "Mobile app"],
              ["/contact", "Contact"],
              ["/login", "Sign in"],
            ].map(([href, label]) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileMenuOpen(false)}
                aria-current={isActive(href) ? "page" : undefined}
                className={`rounded-xl px-4 py-3 transition-colors ${
                  isActive(href)
                    ? "bg-[#e2f5f1] text-[#006b5f] dark:bg-[#123b3b] dark:text-[#0ED2B0]"
                    : "text-[#434750] hover:bg-slate-100 dark:text-[#CBD5E1] dark:hover:bg-slate-800"
                }`}
              >
                {label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}

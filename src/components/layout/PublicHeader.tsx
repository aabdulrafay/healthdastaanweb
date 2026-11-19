"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, LayoutDashboard, LogOut, Menu, X } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { BrandEmblem } from "@/components/ui/brand-emblem";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "./ThemeToggle";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { LogoutConfirmDialog } from "./LogoutConfirmDialog";
import { authService, subscribeAuth } from "@/features/auth/auth-service";

export function PublicHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const activeRole = useSyncExternalStore(
    subscribeAuth,
    () => authService.getPortalRole(),
    () => null
  );

  const handleSignOut = async () => {
    await authService.logout();
    setMobileMenuOpen(false);
    router.push("/");
    router.refresh();
  };

  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);
  const navLinkClass = (href: string) =>
    `rounded-full px-4 py-2 transition-all duration-300 ${
      isActive(href)
        ? "bg-[#e2f5f1] text-[#006b5f] shadow-sm dark:bg-[#123b3b] dark:text-[#0ED2B0]"
        : "hover:bg-slate-100 hover:text-[#006b5f] dark:hover:bg-slate-800 dark:hover:text-[#0ED2B0]"
    }`;

  const dashboardLabel =
    activeRole === "doctor"
      ? "Doctor Dashboard"
      : activeRole === "org"
        ? "Hospital Dashboard"
        : "Dashboard";

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/75 shadow-[0_1px_0_rgba(15,23,42,0.03)] backdrop-blur-xl transition-colors duration-500 dark:border-slate-800/80 dark:bg-[#0b131e]/75">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href={activeRole ? `/${activeRole}` : "/"}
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
            href="/"
            aria-current={isActive("/") ? "page" : undefined}
            className={navLinkClass("/")}
          >
            Home
          </Link>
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
          <LanguageSwitcher />
          {activeRole ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Link href={`/${activeRole}`}>
                <Button
                  size="sm"
                  className="gap-1.5 rounded-full px-4 shadow-lg shadow-[#00A896]/15 transition-transform duration-300 hover:-translate-y-0.5"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  {dashboardLabel}
                </Button>
              </Link>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setLogoutModalOpen(true)}
                className="gap-1.5 rounded-full border-[rgba(186,26,26,0.25)] text-xs font-bold text-[#BA1A1A] hover:bg-[rgba(186,26,26,0.08)]"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </Button>
            </div>
          ) : (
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
          )}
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
              ["/", "Home"],
              ["/about", "About"],
              ["/services", "For care teams"],
              ["/mobile-app", "Mobile app"],
              ["/contact", "Contact"],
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
            {activeRole ? (
              <>
                <Link
                  href={`/${activeRole}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl bg-[#e2f5f1] px-4 py-3 font-bold text-[#006b5f] dark:bg-[#123b3b] dark:text-[#0ED2B0]"
                >
                  {dashboardLabel}
                </Link>
                <button
                  type="button"
                  onClick={() => setLogoutModalOpen(true)}
                  className="flex items-center gap-2 rounded-xl px-4 py-3 text-start font-bold text-[#BA1A1A] hover:bg-[rgba(186,26,26,0.06)]"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className={`rounded-xl px-4 py-3 transition-colors ${
                  isActive("/login")
                    ? "bg-[#e2f5f1] text-[#006b5f] dark:bg-[#123b3b] dark:text-[#0ED2B0]"
                    : "text-[#434750] hover:bg-slate-100 dark:text-[#CBD5E1] dark:hover:bg-slate-800"
                }`}
              >
                Sign in
              </Link>
            )}
          </div>
        </nav>
      )}

      <LogoutConfirmDialog
        open={logoutModalOpen}
        onOpenChange={setLogoutModalOpen}
        onConfirm={handleSignOut}
        roleName={dashboardLabel}
      />
    </header>
  );
}

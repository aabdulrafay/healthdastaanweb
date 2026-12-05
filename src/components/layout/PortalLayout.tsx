"use client";

import React, { useState, useEffect, useSyncExternalStore } from "react";
import NextLink from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  X,
  Activity,
  LogOut,
  ChevronRight,
  Stethoscope,
  Users,
  FileHeart,
  BrainCircuit,
  Calendar,
  Settings,
  Building2,
  Users2,
  GitFork,
  ShieldCheck,
  FileSpreadsheet,
  ShieldAlert,
  Server,
  KeyRound,
  FileText,
  LucideIcon,
  CircleDot,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BrandEmblem } from "@/components/ui/brand-emblem";
import { ThemeToggle } from "./ThemeToggle";
import { LocaleToggle } from "./LocaleToggle";
import { LogoutConfirmDialog } from "./LogoutConfirmDialog";
import { authService, subscribeAuth } from "@/features/auth/auth-service";
import { UserRole } from "@/types";

const iconMap: Record<string, LucideIcon> = {
  stethoscope: Stethoscope,
  users: Users,
  fileHeart: FileHeart,
  brainCircuit: BrainCircuit,
  calendar: Calendar,
  settings: Settings,
  building: Building2,
  users2: Users2,
  gitFork: GitFork,
  shieldCheck: ShieldCheck,
  fileSpreadsheet: FileSpreadsheet,
  shieldAlert: ShieldAlert,
  server: Server,
  keyRound: KeyRound,
  fileText: FileText,
  activity: Activity,
};

export interface PortalNavItem {
  title: string;
  href: string;
  iconName: string;
  badge?: string;
}

interface PortalLayoutProps {
  role: UserRole;
  portalTitle: string;
  portalBadge: string;
  navItems: PortalNavItem[];
  children: React.ReactNode;
}

export function PortalLayout({
  role,
  portalTitle,
  portalBadge,
  navItems,
  children,
}: PortalLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [hydrating, setHydrating] = useState(() => authService.getPortalRole() === null);
  const pathname = usePathname();
  const router = useRouter();

  // Zero-Client-Trust: verify active session role from server /api/auth/me
  const verifiedRole = useSyncExternalStore(
    subscribeAuth,
    () => authService.getPortalRole(),
    () => role
  );

  useEffect(() => {
    let cancelled = false;
    if (verifiedRole === null) {
      void authService.hydrate().finally(() => {
        if (!cancelled) setHydrating(false);
      });
    } else {
      void Promise.resolve().then(() => {
        if (!cancelled) setHydrating(false);
      });
    }
    return () => {
      cancelled = true;
    };
  }, [verifiedRole]);

  useEffect(() => {
    if (typeof window !== "undefined" && !hydrating && verifiedRole !== role) {
      if (!verifiedRole) {
        router.replace("/login");
      } else {
        router.replace(`/unauthorized?required=${role}&current=${verifiedRole}`);
      }
    }
  }, [verifiedRole, hydrating, role, router]);

  if (hydrating || verifiedRole !== role) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--surface)]">
        <div className="flex flex-col items-center gap-3 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-[#006b5f]" />
          <p className="text-xs font-semibold text-[var(--on-surface-variant)]">
            Verifying clinical workstation authorization...
          </p>
        </div>
      </div>
    );
  }

  const handleLogoutClick = () => {
    setLogoutModalOpen(true);
  };

  const handleLogoutConfirm = async () => {
    await authService.logout();
    router.push("/login");
  };

  const getRoleTheme = (userRole: UserRole) => {
    switch (userRole) {
      case "doctor":
        return {
          accent: "text-[#00875A] dark:text-[#10B981]",
          badgeVariant: "cleared" as const,
          activeBg:
            "bg-[rgba(0,135,90,0.08)] text-[#00875A] border-s-3 border-[#00875A] font-bold dark:bg-[rgba(16,185,129,0.12)] dark:text-[#10B981]",
        };
      case "org":
        return {
          accent: "text-[#00A896] dark:text-[#0ED2B0]",
          badgeVariant: "tracking" as const,
          activeBg:
            "bg-[rgba(0,168,150,0.08)] text-[#006b5f] border-s-3 border-[#00A896] font-bold dark:bg-[rgba(14,210,176,0.12)] dark:text-[#0ED2B0]",
        };
    }
  };

  const theme = getRoleTheme(role);

  return (
    <div className="flex min-h-screen bg-[#f7f9ff] text-[#121d27] dark:bg-[#0b131e] dark:text-[#f1f5f9]">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#002654]/40 backdrop-blur-xs md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 start-0 z-50 flex w-72 flex-col border-e border-[rgba(11,60,120,0.08)] bg-white transition-transform duration-200 ease-in-out md:static md:translate-x-0 dark:border-[#1E3046] dark:bg-[#111C2A] ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        {/* Brand / Logo Section */}
        <div className="flex h-18 items-center justify-between border-b border-[rgba(11,60,120,0.08)] px-6 dark:border-[#1E3046]">
          <NextLink href="/" className="flex items-center gap-2.5">
            <BrandEmblem size={34} />
            <div>
              <span className="font-extrabold tracking-tight text-[#002654] dark:text-white">
                HealthDastaan
              </span>
              <span className="block text-[10px] font-bold tracking-wider text-[#00A896] uppercase dark:text-[#0ED2B0]">
                Clinical Workspace
              </span>
            </div>
          </NextLink>

          <button
            type="button"
            className="rounded-lg p-1 text-[#737781] hover:bg-slate-100 md:hidden dark:text-slate-400 dark:hover:bg-slate-800"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Portal Identifier Badge */}
        <div className="border-b border-[rgba(11,60,120,0.06)] px-6 py-4 dark:border-[#1E3046]/60">
          <Badge variant={theme.badgeVariant} className="mb-1.5 text-[10px]">
            {portalBadge}
          </Badge>
          <div className="font-bold text-[#002654] dark:text-white">{portalTitle}</div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-4">
          {navItems.map((item) => {
            const Icon = iconMap[item.iconName] || Activity;
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <NextLink
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                onClick={() => setSidebarOpen(false)}
                className={`group flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? theme.activeBg
                    : "text-[#434750] hover:bg-[#edf4ff] hover:text-[#002654] dark:text-[#CBD5E1] dark:hover:bg-[#162436] dark:hover:text-white"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`h-4 w-4 ${
                      isActive
                        ? theme.accent
                        : "text-[#737781] group-hover:text-[#00A896]"
                    }`}
                  />
                  <span>{item.title}</span>
                </div>
                {item.badge && (
                  <span className="rounded-md bg-[#edf4ff] px-1.5 py-0.5 text-[10px] font-bold text-[#002654] dark:bg-[#162436] dark:text-[#abc7fe]">
                    {item.badge}
                  </span>
                )}
              </NextLink>
            );
          })}
        </nav>

        {/* Footer Session Controls */}
        <div className="border-t border-[rgba(11,60,120,0.08)] p-4 dark:border-[#1E3046]">
          <div className="mb-3 rounded-lg bg-[#edf4ff] p-2.5 text-xs dark:bg-[#162436]">
            <div className="flex items-center gap-1.5 font-bold text-[#002654] dark:text-white">
              <CircleDot className="h-3 w-3 animate-pulse text-[#00875A]" />
              <span>Protected workspace</span>
            </div>
            <div className="mt-0.5 text-[11px] text-[#737781] dark:text-[#94A3B8]">
              Station:{" "}
              <strong className="font-semibold text-[#006b5f] dark:text-[#0ED2B0]">
                {role === "doctor" ? "Practitioner" : "Healthcare Facility"}
              </strong>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleLogoutClick}
            className="w-full justify-center gap-2 border-[rgba(186,26,26,0.25)] text-xs text-[#BA1A1A] hover:bg-[rgba(186,26,26,0.08)]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </Button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top Header Bar */}
        <header className="flex h-18 items-center justify-between border-b border-[rgba(11,60,120,0.08)] bg-white/80 px-6 backdrop-blur-md dark:border-[#1E3046] dark:bg-[#111C2A]/80">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="rounded-lg p-2 text-[#737781] hover:bg-slate-100 md:hidden dark:text-slate-400 dark:hover:bg-slate-800"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm text-[#737781] dark:text-[#94A3B8]">
              <span className="font-semibold text-[#002654] dark:text-white">
                HealthDastaan
              </span>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="font-semibold text-[#006b5f] dark:text-[#0ED2B0]">
                {portalTitle}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <LocaleToggle />
            <ThemeToggle />
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogoutClick}
              className="gap-1.5 border-[rgba(186,26,26,0.25)] text-xs font-bold text-[#BA1A1A] hover:bg-[rgba(186,26,26,0.08)]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </Button>
          </div>
        </header>

        {/* Admin Two-Step Notice if present */}

        {/* Content Body */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </main>
      </div>

      <LogoutConfirmDialog
        open={logoutModalOpen}
        onOpenChange={setLogoutModalOpen}
        onConfirm={handleLogoutConfirm}
        roleName={portalTitle}
      />
    </div>
  );
}

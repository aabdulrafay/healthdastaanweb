"use client";

import React, { useState } from "react";
import NextLink from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  X,
  Activity,
  LogOut,
  ChevronRight,
  Lock,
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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { authService } from "@/features/auth/auth-service";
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
  adminTwoStepNotice?: string;
  currentLocale: string;
  children: React.ReactNode;
}

export function PortalLayout({
  role,
  portalTitle,
  portalBadge,
  navItems,
  adminTwoStepNotice,
  currentLocale,
  children,
}: PortalLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    authService.clearDevMockRole();
    router.push("/login");
  };

  const getRoleTheme = (userRole: UserRole) => {
    switch (userRole) {
      case "doctor":
        return {
          accent: "text-blue-600 dark:text-blue-400",
          badgeVariant: "default" as const,
          activeBg: "bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300",
        };
      case "org":
        return {
          accent: "text-emerald-600 dark:text-emerald-400",
          badgeVariant: "success" as const,
          activeBg:
            "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300",
        };
      case "admin":
        return {
          accent: "text-purple-600 dark:text-purple-400",
          badgeVariant: "secondary" as const,
          activeBg:
            "bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300",
        };
    }
  };

  const theme = getRoleTheme(role);

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 start-0 z-50 flex w-72 flex-col border-e border-slate-200/80 bg-white transition-transform duration-200 ease-in-out md:static md:translate-x-0 dark:border-slate-800 dark:bg-slate-900 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        {/* Brand / Logo */}
        <div className="flex h-16 items-center justify-between border-b border-slate-200/80 px-6 dark:border-slate-800">
          <NextLink href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <span className="font-bold tracking-tight text-slate-900 dark:text-white">
                HealthDastaan
              </span>
              <span className="block text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                Web Portal
              </span>
            </div>
          </NextLink>

          <button
            type="button"
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 md:hidden dark:text-slate-400 dark:hover:bg-slate-800"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Portal Identifier */}
        <div className="border-b border-slate-100 px-6 py-4 dark:border-slate-800/60">
          <Badge variant={theme.badgeVariant} className="mb-1 text-[11px]">
            {portalBadge}
          </Badge>
          <div className="font-semibold text-slate-900 dark:text-slate-100">
            {portalTitle}
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-4">
          {navItems.map((item) => {
            const Icon = iconMap[item.iconName] || Activity;
            const isActive = pathname === item.href;
            return (
              <NextLink
                key={item.href}
                href={item.href}
                className={`group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? theme.activeBg
                    : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800/60"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`h-4 w-4 ${
                      isActive
                        ? theme.accent
                        : "text-slate-400 group-hover:text-slate-600"
                    }`}
                  />
                  <span>{item.title}</span>
                </div>
                {item.badge && (
                  <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                    {item.badge}
                  </span>
                )}
              </NextLink>
            );
          })}
        </nav>

        {/* Role & Sign Out Footer */}
        <div className="border-t border-slate-200/80 p-4 dark:border-slate-800">
          <div className="mb-3 rounded-lg bg-slate-50 p-2.5 text-xs dark:bg-slate-800/40">
            <div className="font-medium text-slate-700 dark:text-slate-300">
              Dev Session Cookie
            </div>
            <div className="font-mono text-slate-500">mock_role: {role}</div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleLogout}
            className="w-full justify-center gap-2 border-slate-200 text-xs text-slate-700 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </Button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header */}
        <header className="flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/80 px-6 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/80">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 md:hidden dark:text-slate-400 dark:hover:bg-slate-800"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
              <span>HealthDastaan</span>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="font-medium text-slate-900 dark:text-white">
                {portalTitle}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <NextLink href="/status">
              <Button variant="ghost" size="sm" className="hidden text-xs sm:flex">
                <Activity className="me-1 h-3.5 w-3.5 text-emerald-600" />
                <span>API Status</span>
              </Button>
            </NextLink>
            <LanguageSwitcher currentLocale={currentLocale} />
          </div>
        </header>

        {/* Admin Two-Step Notice if present */}
        {adminTwoStepNotice && (
          <div className="border-b border-amber-200/80 bg-amber-50 px-6 py-3 dark:border-amber-900/40 dark:bg-amber-950/20">
            <div className="flex items-center gap-2.5 text-xs text-amber-900 dark:text-amber-200">
              <Lock className="h-4 w-4 shrink-0 text-amber-600" />
              <span className="font-semibold">Security Note:</span>
              <span>{adminTwoStepNotice}</span>
            </div>
          </div>
        )}

        {/* Content Body */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

"use client";

import React, { useState, useEffect, useSyncExternalStore, useRef } from "react";
import { useTranslations } from "next-intl";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import NextLink from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  X,
  Activity,
  LogOut,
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
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandEmblem } from "@/components/ui/brand-emblem";
import { ThemeToggle } from "./ThemeToggle";
import { LocaleToggle } from "./LocaleToggle";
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
}

interface PortalLayoutProps {
  role: UserRole;
  navItems: PortalNavItem[];
  children: React.ReactNode;
}

export function PortalLayout({ role, navItems, children }: PortalLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [hydrating, setHydrating] = useState(() => authService.getPortalRole() === null);
  const t = useTranslations("workspace");
  const sidebar = useRef<HTMLDialogElement>(null);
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

  useEffect(() => {
    if (sidebarOpen) sidebar.current?.showModal();
    else sidebar.current?.close();
  }, [sidebarOpen]);

  if (hydrating || verifiedRole !== role) {
    return (
      <div className="bg-hd-background flex min-h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-center">
          <Loader2 className="text-hd-secondary h-8 w-8 animate-spin" />
          <p className="text-hd-caption text-hd-text-secondary font-semibold">
            {t("checking")}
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

  const title = t(role === "doctor" ? "doctor" : "org");

  const navigation = (
    <nav aria-label={t("navigation")} className="space-y-1 overflow-y-auto p-4">
      {navItems.map((item) => {
        const Icon = iconMap[item.iconName] || Activity;
        const active = pathname === item.href;
        return (
          <NextLink
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            onClick={() => setSidebarOpen(false)}
            className={`min-h-hd-target rounded-hd-field text-hd-small flex items-center gap-3 border-s-4 px-3 transition-colors ${
              active
                ? "border-hd-secondary bg-hd-accent text-hd-accent-foreground font-semibold"
                : "text-hd-text-secondary hover:bg-hd-surface-muted border-transparent"
            }`}
          >
            <Icon aria-hidden="true" className="size-5 shrink-0" />
            {t(item.title)}
          </NextLink>
        );
      })}
    </nav>
  );

  return (
    <div className="bg-hd-background text-hd-text-primary flex min-h-screen">
      <a
        href="#workspace-content"
        className="focus:bg-hd-surface sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:p-3"
      >
        {t("skip")}
      </a>
      <aside className="border-hd-border bg-hd-surface hidden w-60 shrink-0 border-e md:block">
        <div className="text-hd-primary px-4 pt-4 font-bold">{title}</div>
        {navigation}
      </aside>

      <dialog
        ref={sidebar}
        aria-label={t("navigation")}
        onCancel={() => setSidebarOpen(false)}
        className="border-hd-border bg-hd-surface text-hd-text-primary backdrop:bg-hd-text-primary/40 fixed inset-y-0 start-0 m-0 h-dvh max-h-dvh w-72 max-w-full border-e md:hidden"
      >
        <div className="flex items-center justify-between gap-2 px-4 pt-4">
          <span className="text-hd-primary font-bold">{title}</span>
          <Button
            variant="ghost"
            size="icon"
            aria-label={t("close")}
            onClick={() => setSidebarOpen(false)}
          >
            <X aria-hidden="true" className="size-5" />
          </Button>
        </div>
        {navigation}
      </dialog>

      <div className="min-w-0 flex-1">
        <header className="min-h-hd-target border-hd-border bg-hd-surface flex flex-wrap items-center justify-between gap-2 border-b p-2 sm:px-4">
          <div className="flex min-w-0 items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setSidebarOpen(true)}
              aria-label={t("open")}
              aria-expanded={sidebarOpen}
            >
              <Menu aria-hidden="true" className="size-5" />
            </Button>
            <NextLink
              href="/"
              className="min-h-hd-target text-hd-primary flex items-center gap-2 font-semibold"
            >
              <BrandEmblem size={28} />
              <span className="hidden sm:inline">HealthDastaan</span>
              <span className="sr-only sm:hidden">HealthDastaan</span>
            </NextLink>
          </div>
          <div className="flex items-center gap-1">
            <LocaleToggle />
            <ThemeToggle />
            <Button
              variant="ghost"
              size="icon"
              onClick={handleLogoutClick}
              aria-label={t("signOut")}
              title={t("signOut")}
            >
              <LogOut aria-hidden="true" className="size-5 rtl:rotate-180" />
            </Button>
          </div>
        </header>
        <main id="workspace-content" tabIndex={-1} className="p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </main>
      </div>

      {logoutModalOpen && (
        <ConfirmDialog
          title={t("signOutTitle")}
          consequence={t("signOutDescription")}
          action={t("signOut")}
          onConfirm={handleLogoutConfirm}
          onClose={() => setLogoutModalOpen(false)}
        />
      )}
    </div>
  );
}

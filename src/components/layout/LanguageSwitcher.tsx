"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Languages } from "lucide-react";
import { useLocale } from "next-intl";
import { Button } from "@/components/ui/button";

interface LanguageSwitcherProps {
  currentLocale?: string;
}

export function LanguageSwitcher({ currentLocale }: LanguageSwitcherProps) {
  const router = useRouter();
  const contextLocale = useLocale();
  const locale = currentLocale || contextLocale || "en";
  const [isPending, startTransition] = useTransition();

  const toggleLanguage = () => {
    const nextLocale = locale === "ur" ? "en" : "ur";
    // Set cookie for 1 year
    document.cookie = `NEXT_LOCALE=${nextLocale}; path=/; max-age=31536000; SameSite=Lax`;
    startTransition(() => {
      router.refresh();
      // Also reload window to ensure clean dir attribute transition on documentElement
      window.location.reload();
    });
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={toggleLanguage}
      disabled={isPending}
      className="shadow-clinical-1 flex items-center gap-1.5 rounded-full border-[rgba(11,60,120,0.12)] bg-white/90 px-3 text-xs font-semibold text-[var(--on-surface)] transition-all hover:border-[#00a896]/40 hover:text-[#002654] dark:border-slate-700 dark:bg-slate-900/60 dark:text-[#CBD5E1] dark:hover:text-[#0ED2B0]"
      aria-label="Switch Language / زبان تبدیل کریں"
    >
      <Languages className="h-3.5 w-3.5 text-[#006b5f] dark:text-[#0ED2B0]" />
      <span>{locale === "ur" ? "English" : "اردو"}</span>
    </Button>
  );
}

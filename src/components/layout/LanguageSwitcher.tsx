"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Languages } from "lucide-react";
import { useLocale } from "next-intl";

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
    <button
      type="button"
      onClick={toggleLanguage}
      disabled={isPending}
      className="flex h-9 items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/90 px-3 text-xs font-bold text-[#434750] shadow-xs transition-all hover:border-[#00a896]/50 hover:bg-[#edf4ff] hover:text-[#002654] dark:border-slate-700 dark:bg-slate-900/60 dark:text-[#CBD5E1] dark:hover:border-[#00a896]/50 dark:hover:bg-slate-800 dark:hover:text-white"
      aria-label="Switch Language / زبان تبدیل کریں"
      title="Switch Language / زبان تبدیل کریں"
    >
      <Languages className="h-3.5 w-3.5 text-[#006b5f] dark:text-[#0ED2B0]" />
      <span>{locale === "ur" ? "English" : "اردو"}</span>
    </button>
  );
}

"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Languages } from "lucide-react";
import { Button } from "@/components/ui/button";

interface LanguageSwitcherProps {
  currentLocale: string;
}

export function LanguageSwitcher({ currentLocale }: LanguageSwitcherProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const toggleLanguage = () => {
    const nextLocale = currentLocale === "ur" ? "en" : "ur";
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
      className="shadow-clinical-1 flex items-center gap-1.5 border-[rgba(11,60,120,0.12)] bg-white/90 text-xs font-semibold text-[var(--on-surface)] transition-all hover:border-[#00a896]/40 hover:text-[#002654]"
      aria-label="Switch Language / زبان تبدیل کریں"
    >
      <Languages className="h-4 w-4 text-[#006b5f]" />
      <span>{currentLocale === "ur" ? "English" : "اردو"}</span>
    </Button>
  );
}

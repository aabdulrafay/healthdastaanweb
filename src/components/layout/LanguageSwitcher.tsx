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
      className="flex items-center gap-1.5 border-slate-200 bg-white/80 text-xs font-semibold shadow-xs backdrop-blur-xs hover:bg-slate-100"
      aria-label="Switch Language / زبان تبدیل کریں"
    >
      <Languages className="h-4 w-4 text-blue-600" />
      <span>{currentLocale === "ur" ? "English" : "اردو"}</span>
    </Button>
  );
}

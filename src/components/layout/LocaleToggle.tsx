"use client";

import { useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import { Languages } from "lucide-react";
import { Button } from "@/components/ui/button";

export function LocaleToggle() {
  const locale = useLocale();
  const router = useRouter();
  const nextLocale = locale === "ur" ? "en" : "ur";

  const handleToggle = () => {
    document.cookie = `hd_locale=${nextLocale}; path=/; max-age=31536000; SameSite=Lax`;
    router.refresh();
  };

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={handleToggle}
      aria-label={
        locale === "ur" ? "Switch language to English" : "Switch language to Urdu"
      }
      className="h-8 gap-1.5 px-2.5 text-xs font-semibold"
    >
      <Languages className="h-3.5 w-3.5" />
      <span>{locale === "ur" ? "EN" : "اردو"}</span>
    </Button>
  );
}

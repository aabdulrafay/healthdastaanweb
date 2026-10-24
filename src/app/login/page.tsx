import Link from "next/link";
import { getLocale } from "next-intl/server";
import { ArrowLeft } from "lucide-react";
import { LoginForm } from "@/features/auth/LoginForm";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { BrandEmblem } from "@/components/ui/brand-emblem";

export default async function LoginPage() {
  const locale = await getLocale();

  return (
    <div className="flex min-h-screen flex-col bg-[#f7f9ff] text-[#121d27] dark:bg-[#0b131e] dark:text-[#f1f5f9]">
      {/* Top Bar */}
      <header className="border-b border-[rgba(11,60,120,0.08)] bg-white/80 backdrop-blur-md dark:border-[#1E3046] dark:bg-[#0b131e]/80">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-sm font-semibold text-[#002654] transition-colors hover:text-[#00A896] dark:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <BrandEmblem size={28} />
            <span>HealthDastaan</span>
          </Link>

          <div className="flex items-center gap-3">
            <LanguageSwitcher currentLocale={locale} />
          </div>
        </div>
      </header>

      {/* Main Form Center */}
      <main className="flex flex-1 items-center justify-center p-4 py-12 sm:p-6 lg:p-8">
        <LoginForm />
      </main>
    </div>
  );
}

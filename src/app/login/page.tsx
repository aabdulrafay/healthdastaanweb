import Link from "next/link";
import { getLocale } from "next-intl/server";
import { ArrowLeft } from "lucide-react";
import { LoginForm } from "@/features/auth/LoginForm";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";

export default async function LoginPage() {
  const locale = await getLocale();

  return (
    <div className="flex min-h-screen flex-col bg-slate-50/60">
      {/* Header */}
      <header className="border-b border-slate-200/80 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>HealthDastaan Home</span>
          </Link>

          <div className="flex items-center gap-3">
            <LanguageSwitcher currentLocale={locale} />
          </div>
        </div>
      </header>

      {/* Main Form Center */}
      <main className="flex flex-1 items-center justify-center p-4 sm:p-6 lg:p-8">
        <LoginForm />
      </main>
    </div>
  );
}

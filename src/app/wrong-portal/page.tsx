import { PageHeader } from "@/components/ui/states";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { BrandLogo } from "@/components/ui/brand-emblem";
import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { errorMessage } from "@/lib/error-message";
import { Building2, ShieldAlert, Stethoscope } from "lucide-react";

export default async function WrongPortal({
  searchParams,
}: {
  searchParams: Promise<{ destination?: string }>;
}) {
  const { destination } = await searchParams;
  const locale = await getLocale();
  const workspace = await getTranslations("workspace");
  const isUr = locale === "ur";

  return (
    <div className="bg-hd-background text-hd-text-primary flex min-h-screen flex-col">
      <PublicHeader />
      <main className="flex flex-1 items-center justify-center p-4 py-12 sm:p-6 lg:p-8">
        <div className="w-full max-w-md">
          <div className="shadow-clinical-2 rounded-hd-xlarge border-hd-border bg-hd-surface space-y-6 border p-6 sm:p-8">
            <div className="flex flex-col items-center space-y-3 text-center">
              <BrandLogo height={40} className="mb-1" />
              <div className="bg-hd-warning-background text-hd-warning flex h-12 w-12 items-center justify-center rounded-full">
                <ShieldAlert className="h-6 w-6" />
              </div>
              <PageHeader title={errorMessage("WRONG_PORTAL", locale)} size="compact" />
              <p className="text-hd-caption text-hd-text-secondary leading-relaxed">
                {isUr
                  ? "براہ کرم اپنے اکاؤنٹ کے مطابق درست پورٹل منتخب کر کے سائن ان کریں۔"
                  : "Choose the workspace that matches your account type to sign in."}
              </p>
            </div>

            <div className="space-y-3">
              <Link
                href="/login"
                className="rounded-hd-field bg-hd-primary text-hd-primary-foreground hover:bg-hd-primary/90 min-h-hd-target text-hd-small flex w-full items-center justify-center gap-2 px-4 py-2.5 font-bold transition-colors"
              >
                <Stethoscope className="h-4 w-4" />
                {workspace("doctor")}
              </Link>

              <Link
                href="/login?portal=org"
                className="rounded-hd-field border-hd-border bg-hd-surface-muted hover:bg-hd-surface-muted/80 min-h-hd-target text-hd-small text-hd-text-primary flex w-full items-center justify-center gap-2 border px-4 py-2.5 font-bold transition-colors"
              >
                <Building2 className="h-4 w-4" />
                {workspace("org")}
              </Link>

              {destination === "admin" && (
                <a
                  href="https://admin.healthdastaan.com/login"
                  className="rounded-hd-field border-hd-border min-h-hd-target text-hd-small text-hd-secondary hover:bg-hd-surface-muted flex w-full items-center justify-center border px-4 py-2.5 font-bold transition-colors"
                >
                  {isUr ? "منتظم کا پورٹل" : "Admin sign-in"}
                </a>
              )}
            </div>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}

import Link from "next/link";
import { ShieldAlert, ArrowLeft, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BrandEmblem } from "@/components/ui/brand-emblem";
import { getTranslations } from "next-intl/server";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";

export default async function UnauthorizedPage({
  searchParams,
}: {
  searchParams: Promise<{ required?: string; current?: string }>;
}) {
  const t = await getTranslations("unauthorized");
  const params = await searchParams;

  return (
    <div className="flex min-h-screen flex-col overflow-hidden bg-[var(--surface)]">
      <PublicHeader />
      <main className="relative flex flex-1 items-center justify-center p-4">
        {/* Background radial glow */}
        <div className="pointer-events-none absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-red-400/10 blur-3xl" />

        <Card accent="critical" className="shadow-clinical-2 relative w-full max-w-lg">
          <CardHeader className="text-center">
            <div className="mx-auto mb-2 flex items-center justify-center">
              <BrandEmblem size={44} />
            </div>
            <div className="mx-auto my-2 flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/15 text-[#BA1A1A]">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <CardTitle className="text-2xl font-extrabold tracking-tight text-[var(--on-surface)]">
              {t("title")}
            </CardTitle>
            <CardDescription className="text-xs text-[var(--on-surface-variant)]">
              {t("message")}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="rounded-xl border border-[rgba(11,60,120,0.1)] bg-[var(--surface-container-low)] p-4 font-mono text-xs">
              <div className="flex justify-between border-b border-[rgba(11,60,120,0.06)] py-1.5">
                <span className="text-[var(--outline)]">Required Role Guard:</span>
                <span className="font-bold text-[#002654]">
                  {params.required || "Role required"}
                </span>
              </div>
              <div className="flex justify-between py-1.5 pt-2">
                <span className="text-[var(--outline)]">Current Mock Session:</span>
                <span className="font-bold text-[#BA1A1A]">
                  {params.current || "None / Unauthenticated"}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row">
              <Link href="/" className="flex-1">
                <Button variant="outline" className="w-full gap-2 font-semibold">
                  <ArrowLeft className="h-4 w-4" />
                  <span>{t("backHome")}</span>
                </Button>
              </Link>

              <Link href="/login" className="flex-1">
                <Button className="w-full gap-2 font-semibold">
                  <KeyRound className="h-4 w-4" />
                  <span>{t("goToLogin")}</span>
                </Button>
              </Link>
            </div>

            <p className="text-center text-[11px] text-[var(--outline)]">
              Architectural reminder: Real authorization and consent evaluation are
              enforced cryptographically by the NestJS backend on every API request.
            </p>
          </CardContent>
        </Card>
      </main>
      <PublicFooter />
    </div>
  );
}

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
import { getTranslations } from "next-intl/server";

export default async function UnauthorizedPage({
  searchParams,
}: {
  searchParams: Promise<{ required?: string; current?: string }>;
}) {
  const t = await getTranslations("unauthorized");
  const params = await searchParams;

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <Card className="w-full max-w-lg border-red-200/80 shadow-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-red-600">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <CardTitle className="text-2xl font-bold text-slate-900">
            {t("title")}
          </CardTitle>
          <CardDescription className="text-slate-600">{t("message")}</CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs text-slate-600">
            <div className="flex justify-between py-1">
              <span className="text-slate-400">Required Role:</span>
              <span className="font-semibold text-slate-900">
                {params.required || "Role required"}
              </span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-400">Current Mock Role:</span>
              <span className="font-semibold text-red-600">
                {params.current || "None / Unauthenticated"}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Link href="/" className="flex-1">
              <Button variant="outline" className="w-full gap-2">
                <ArrowLeft className="h-4 w-4" />
                <span>{t("backHome")}</span>
              </Button>
            </Link>

            <Link href="/login" className="flex-1">
              <Button className="w-full gap-2">
                <KeyRound className="h-4 w-4" />
                <span>{t("goToLogin")}</span>
              </Button>
            </Link>
          </div>

          <p className="text-center text-[11px] text-slate-400">
            Architectural reminder: Real authorization and consent evaluation are enforced
            cryptographically by the NestJS backend on every API request.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

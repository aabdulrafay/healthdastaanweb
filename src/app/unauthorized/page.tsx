import Link from "next/link";
import { ShieldAlert, KeyRound, LayoutDashboard, Building2, LogIn } from "lucide-react";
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
  searchParams: Promise<{
    required?: string;
    current?: string;
    reason?: string;
    status?: string;
  }>;
}) {
  const t = await getTranslations("unauthorized");
  const params = await searchParams;

  const isDoctor = params.current === "doctor";
  const isOrg = params.current === "org";
  const isPendingPractitioner =
    params.reason === "PRACTITIONER_NOT_APPROVED" && params.status !== "rejected";
  const isRejectedPractitioner =
    params.reason === "PRACTITIONER_NOT_APPROVED" && params.status === "rejected";

  const requiredLabel =
    params.required === "org"
      ? "Healthcare Organization Portal"
      : params.required === "doctor"
        ? "Doctor Clinical Workspace"
        : "Restricted Clinical Station";

  const currentLabel = isPendingPractitioner
    ? "Practitioner Account (Awaiting Approval)"
    : isRejectedPractitioner
      ? "Practitioner Application (Rejected)"
      : isDoctor
        ? "Doctor Account (Active)"
        : isOrg
          ? "Facility Admin Account (Active)"
          : "No Active Authorized Session";

  const primaryHref = isDoctor ? "/doctor" : isOrg ? "/org" : "/login";
  const primaryLabel = isDoctor
    ? "Return to Doctor Dashboard"
    : isOrg
      ? "Return to Hospital Dashboard"
      : "Sign In to Access";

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
              {isPendingPractitioner
                ? "Awaiting Administrator Approval"
                : isRejectedPractitioner
                  ? "Application Not Approved"
                  : t("title")}
            </CardTitle>
            <CardDescription className="mx-auto max-w-sm text-xs leading-relaxed text-[var(--on-surface-variant)]">
              {isPendingPractitioner
                ? "Your practitioner account is awaiting administrator verification and approval (PRACTITIONER_NOT_APPROVED). You will be able to enter the Doctor Clinical Workspace once approved."
                : isRejectedPractitioner
                  ? "Your practitioner application was rejected by an administrator. Please contact support for assistance."
                  : isDoctor && params.required === "org"
                    ? "You are currently signed in with a Doctor account. The Organization portal is reserved for facility administrators."
                    : isOrg && params.required === "doctor"
                      ? "You are currently signed in with a Facility Admin account. The Clinical Workspace is reserved for licensed doctors."
                      : t("message")}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="rounded-xl border border-[rgba(11,60,120,0.1)] bg-[var(--surface-container-low)] p-4 text-xs">
              <div className="flex justify-between border-b border-[rgba(11,60,120,0.06)] py-2">
                <span className="text-[#737781] dark:text-[#94A3B8]">
                  Required Access:
                </span>
                <span className="font-bold text-[#002654] dark:text-white">
                  {requiredLabel}
                </span>
              </div>
              <div className="flex justify-between py-2 pt-2.5">
                <span className="text-[#737781] dark:text-[#94A3B8]">
                  Your Active Session:
                </span>
                <span
                  className={`font-bold ${isDoctor || isOrg ? "text-[#006b5f] dark:text-[#0ED2B0]" : "text-[#BA1A1A]"}`}
                >
                  {currentLabel}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row">
              <Link href={primaryHref} className="flex-1">
                <Button className="w-full gap-2 font-bold shadow-xs">
                  {isDoctor ? (
                    <LayoutDashboard className="h-4 w-4" />
                  ) : isOrg ? (
                    <Building2 className="h-4 w-4" />
                  ) : (
                    <LogIn className="h-4 w-4" />
                  )}
                  <span>{primaryLabel}</span>
                </Button>
              </Link>

              <Link href="/login?switch=true" className="flex-1">
                <Button variant="outline" className="w-full gap-2 font-bold">
                  <KeyRound className="h-4 w-4 text-[#00A896]" />
                  <span>
                    {isDoctor || isOrg
                      ? "Switch Account"
                      : "Sign In with Another Account"}
                  </span>
                </Button>
              </Link>
            </div>

            <p className="text-center text-[11px] leading-relaxed text-[var(--outline)]">
              HealthDastaan clinical records are protected by institutional privacy and
              consent governance. If you need access to this facility station, please sign
              in with an authorized account or contact your hospital administrator.
            </p>
          </CardContent>
        </Card>
      </main>
      <PublicFooter />
    </div>
  );
}

"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { AlertCircle, Clock, Download, Lock, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { BrandEmblem } from "@/components/ui/brand-emblem";
import { LogoutConfirmDialog } from "@/components/layout/LogoutConfirmDialog";
import { useAlert } from "@/components/ui/alert-system";
import { loginSchema, LoginFormData } from "./login-schema";
import { authService, subscribeAuth } from "./auth-service";
import { getUserFacingErrorMessage } from "@/lib/api-client";

export function LoginForm() {
  const t = useTranslations("login");
  const router = useRouter();
  const alert = useAlert();
  const searchParams = useSearchParams();
  const isSwitching = searchParams?.get("switch") === "true";
  const [serverError, setServerError] = useState<string | null>(null);
  const [patientNotice, setPatientNotice] = useState<string | null>(null);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);

  useEffect(() => {
    if (isSwitching) {
      void authService.logout();
    }
  }, [isSwitching]);

  const activeRole = useSyncExternalStore(
    subscribeAuth,
    () => authService.getPortalRole(),
    () => null
  );

  const activeUser = useSyncExternalStore(
    subscribeAuth,
    () => authService.getStoredUser() ?? null,
    () => null
  );

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const interval = setInterval(() => {
      setCooldownSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [cooldownSeconds]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (data: LoginFormData) => {
    if (cooldownSeconds > 0) return;

    setServerError(null);
    setPatientNotice(null);
    try {
      const result = await authService.login(data);
      if (result.success && result.user) {
        setFailedAttempts(0);
        authService.setPortalRole(result.user.role);
        const destination = `/${result.user.role}`;
        alert.success(
          "Welcome back",
          `Signed in to ${result.user.role === "doctor" ? "Doctor Clinical Workspace" : "Hospital Dashboard"}`
        );
        // Direct browser navigation guarantees cookies are committed to headers on deployment
        if (typeof window !== "undefined") {
          // eslint-disable-next-line @next/next/no-location-assign-relative-destination
          window.location.assign(destination);
        } else {
          router.push(destination);
        }
      } else if (result.isPatientOnly) {
        const notice =
          result.error ||
          "Patient accounts access their health records and mental health tools via our mobile app. The web portal is reserved for Doctors and Healthcare Facilities.";
        setPatientNotice(notice);
        alert.info("Mobile App Access Required", notice);
      } else {
        const errMsg = result.error || "Authentication failed";
        const isApprovalBlock =
          errMsg.toLowerCase().includes("pending") ||
          errMsg.toLowerCase().includes("rejected") ||
          errMsg.toLowerCase().includes("suspended");
        if (isApprovalBlock) {
          setServerError(errMsg);
          alert.info("Approval Status Notice", errMsg);
        } else {
          const nextAttempts = failedAttempts + 1;
          setFailedAttempts(nextAttempts);
          if (nextAttempts >= 5) {
            setCooldownSeconds(60);
            const lockMsg =
              "Too many failed login attempts. Please wait 60 seconds before trying again.";
            setServerError(lockMsg);
            alert.error("Access Temporarily Locked", lockMsg);
          } else {
            setServerError(errMsg);
            alert.error("Sign-in Failed", errMsg);
          }
        }
      }
    } catch (error) {
      const errorObj = error as { statusCode?: number; message?: string } | undefined;
      const is429 = errorObj?.statusCode === 429;
      const msg = getUserFacingErrorMessage(error, "Sign-in could not be completed.");
      const isApprovalOrVerification =
        errorObj?.statusCode === 403 &&
        (msg.toLowerCase().includes("pending") ||
          msg.toLowerCase().includes("rejected") ||
          msg.toLowerCase().includes("suspended") ||
          msg.toLowerCase().includes("blocked"));

      if (isApprovalOrVerification) {
        setServerError(msg);
        alert.info("Account Access Status", msg);
      } else {
        const nextAttempts = failedAttempts + 1;
        setFailedAttempts(nextAttempts);
        if (
          is429 ||
          msg.toLowerCase().includes("rate limit") ||
          msg.toLowerCase().includes("too many") ||
          nextAttempts >= 5
        ) {
          setCooldownSeconds(60);
          const rateLimitMsg =
            "Too many failed login attempts. Rate limit active. Please wait 60 seconds before trying again.";
          setServerError(rateLimitMsg);
          alert.error("Too Many Requests", rateLimitMsg);
        } else {
          setServerError(msg);
          alert.error("Sign-in Failed", msg);
        }
      }
    }
  };

  const handleSignOut = async () => {
    await authService.logout();
  };

  // If user is already authenticated, the sign-in form becomes hidden
  if (activeRole) {
    const roleLabel =
      activeRole === "doctor"
        ? "Doctor & Clinician Workspace"
        : activeRole === "org"
          ? "Healthcare Organization / Clinic"
          : "Administrator Console";

    return (
      <div className="w-full max-w-md">
        <div className="shadow-clinical-2 space-y-6 rounded-3xl border border-[rgba(11,60,120,0.1)] bg-white p-6 sm:p-8 dark:border-[#1E3046] dark:bg-[#111C2A]">
          <div className="flex flex-col items-center space-y-2 text-center">
            <BrandEmblem size={52} className="mb-1" />
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#e2f5f1] px-3 py-1 text-xs font-bold text-[#006b5f] dark:bg-[#123b3b] dark:text-[#0ED2B0]">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#00A896]" />
              Active Session
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#002654] dark:text-white">
              Already Signed In
            </h1>
            <p className="text-xs text-[#434750] dark:text-[#94A3B8]">
              You are currently logged in to HealthDastaan Web.
            </p>
          </div>

          <div className="rounded-2xl border border-[rgba(11,60,120,0.08)] bg-[#edf4ff]/60 p-4 text-xs dark:border-[#1E3046] dark:bg-[#162436]/60">
            <div className="flex items-center justify-between">
              <span className="font-medium text-[#737781] dark:text-[#94A3B8]">
                Account
              </span>
              <span className="font-bold text-[#002654] dark:text-white">
                {activeUser?.fullName || activeUser?.email || "Verified Clinical User"}
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between border-t border-[rgba(11,60,120,0.06)] pt-2 dark:border-slate-800">
              <span className="font-medium text-[#737781] dark:text-[#94A3B8]">
                Portal Workspace
              </span>
              <span className="font-bold text-[#006b5f] dark:text-[#0ED2B0]">
                {roleLabel}
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <Button
              type="button"
              onClick={() => router.push(`/${activeRole}`)}
              className="shadow-glow-aqua h-11 w-full text-sm font-bold"
            >
              Go to {activeRole === "doctor" ? "Doctor" : "Hospital"} Dashboard &rarr;
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={() => setLogoutModalOpen(true)}
              className="h-11 w-full border-[rgba(186,26,26,0.3)] text-xs font-bold text-[#BA1A1A] hover:bg-[rgba(186,26,26,0.06)]"
            >
              Sign Out / Switch Account
            </Button>
          </div>
        </div>

        <LogoutConfirmDialog
          open={logoutModalOpen}
          onOpenChange={setLogoutModalOpen}
          onConfirm={handleSignOut}
          roleName={roleLabel}
        />
      </div>
    );
  }

  return (
    <div className="w-full max-w-md">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="shadow-clinical-2 space-y-5 rounded-3xl border border-[rgba(11,60,120,0.1)] bg-white p-6 sm:p-8 dark:border-[#1E3046] dark:bg-[#111C2A]"
        noValidate
        id="login-form"
      >
        <div className="flex flex-col items-center space-y-2 text-center">
          <BrandEmblem size={52} className="mb-1" />
          <h1 className="text-2xl font-extrabold tracking-tight text-[#002654] dark:text-white">
            {t("title")}
          </h1>
          <p className="text-xs text-[#434750] dark:text-[#94A3B8]">
            Sign in to your Doctor or Organization workspace.
          </p>
        </div>

        {patientNotice && (
          <div className="space-y-3 rounded-2xl border-2 border-[#00A896]/40 bg-[#edfbf8] p-4 text-xs text-[#006b5f] dark:bg-[#002654]/40 dark:text-[#0ED2B0]">
            <div className="flex items-start gap-2.5">
              <Smartphone className="mt-0.5 h-5 w-5 shrink-0 text-[#00A896]" />
              <div>
                <p className="text-sm font-bold text-[#002654] dark:text-white">
                  Patient Account Detected
                </p>
                <p className="mt-1 leading-relaxed">{patientNotice}</p>
              </div>
            </div>
            <div className="pt-1">
              <Link
                href="/mobile-app"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#00A896] px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#00875A]"
              >
                <Download className="h-4 w-4" />
                Download the Mobile App &rarr;
              </Link>
            </div>
          </div>
        )}

        {cooldownSeconds > 0 && (
          <div className="flex items-center gap-2 rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-xs font-medium text-amber-900 dark:border-amber-700/50 dark:bg-amber-950/40 dark:text-amber-300">
            <Clock className="h-4 w-4 shrink-0 animate-spin text-amber-600" />
            <span>
              Too many failed login attempts. Rate limit active. Please wait{" "}
              <strong>{cooldownSeconds}s</strong> before submitting again.
            </span>
          </div>
        )}

        {serverError && cooldownSeconds === 0 && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <AlertDescription className="text-xs leading-relaxed">
              <span>{serverError}</span>
              {serverError.toLowerCase().includes("verify") && (
                <Link
                  href="/verify-otp"
                  className="mt-1 block font-bold underline hover:opacity-80"
                >
                  Verify your OTP code here &rarr;
                </Link>
              )}
            </AlertDescription>
          </Alert>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="email">Email or phone</Label>
          <Input
            id="email"
            type="text"
            disabled={cooldownSeconds > 0}
            autoComplete="username"
            placeholder="you@example.com or +923001234567"
            aria-invalid={!!errors.email}
            {...register("email")}
          />
          {errors.email && (
            <p className="text-xs font-semibold text-[#BA1A1A]">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password">{t("passwordLabel")}</Label>
          <Input
            id="password"
            type="password"
            disabled={cooldownSeconds > 0}
            autoComplete="current-password"
            placeholder={t("passwordPlaceholder")}
            aria-invalid={!!errors.password}
            {...register("password")}
          />
          {errors.password && (
            <p className="text-xs font-semibold text-[#BA1A1A]">
              {errors.password.message}
            </p>
          )}
        </div>

        <Button
          type="submit"
          id="login-submit-button"
          disabled={isSubmitting || cooldownSeconds > 0}
          className="shadow-glow-aqua h-11 w-full text-sm font-bold"
        >
          {cooldownSeconds > 0
            ? `Locked (${cooldownSeconds}s)`
            : isSubmitting
              ? t("signingIn")
              : t("submitButton")}
        </Button>

        <div className="flex flex-col gap-2 pt-1 text-xs font-semibold text-[#006b5f] sm:flex-row sm:items-center sm:justify-between">
          <Link href="/forgot-password" className="hover:underline">
            Forgot password?
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/doctor/signup"
              className="hover:underline"
              aria-label="Register as a practitioner"
            >
              Register as a practitioner
            </Link>
            <span className="text-gray-300 dark:text-gray-600">|</span>
            <Link
              href="/org/signup"
              className="hover:underline"
              aria-label="Register hospital or clinic"
            >
              Hospital / Clinic join
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-lg bg-[#edf4ff] p-3 text-[11px] leading-relaxed text-[#1f3d6b] dark:bg-[#162436] dark:text-[#abc7fe]">
          <Lock className="h-4 w-4 shrink-0 text-[#00A896]" />
          <span>{t("notice")}</span>
        </div>
      </form>
    </div>
  );
}

"use client";
import { FormField, Select, OtpInput } from "@/components/ui/auth-fields";
import { Input } from "@/components/ui/input";

import { PageHeader } from "@/components/ui/states";
import { Button } from "@/components/ui/button";

import { useTranslations } from "next-intl";

import { useHydrated } from "@/lib/use-hydrated";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { otpCode } from "./field-rules";
import { ArrowRight, CheckCircle2, KeyRound } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { BrandEmblem } from "@/components/ui/brand-emblem";
import { authService } from "./auth-service";
import { ApiError, apiClient, getUserFacingErrorMessage } from "@/lib/api-client";

const schema = z.object({
  userId: z.string().trim().min(1, "Account ID (UUID) is required"),
  code: otpCode,
  purpose: z.enum(["verify_account", "reset_password"]),
});

type FormData = z.infer<typeof schema>;

export function OtpVerificationForm() {
  const copy = useTranslations("authCopy");
  const hydrated = useHydrated();
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialUserId =
    searchParams?.get("challengeId") || searchParams?.get("userId") || "";
  const initialPurpose =
    (searchParams?.get("purpose") as "verify_account" | "reset_password") ||
    "verify_account";

  const [registration, setRegistration] = useState<{
    identifier: string;
    availableAt: number;
  }>();
  const [now, setNow] = useState(0);
  const [resending, setResending] = useState(false);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    try {
      const stored = JSON.parse(
        sessionStorage.getItem("hd_registration_challenge") ?? "null"
      );
      if (stored?.id === initialUserId) queueMicrotask(() => setRegistration(stored));
    } catch {
      /* Ignore stale local state. */
    }
    return () => clearInterval(timer);
  }, [initialUserId]);
  const [verifiedData, setVerifiedData] = useState<{
    userId: string;
    purpose: "verify_account" | "reset_password";
  } | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    mode: "onBlur",
    resolver: zodResolver(schema),
    defaultValues: {
      userId: initialUserId,
      code: "",
      purpose: initialPurpose,
    },
  });

  const onSubmit = async (data: FormData) => {
    setMessage(null);
    setError(null);
    try {
      const response = await authService.verifyOtp(data.userId, data.code, data.purpose);
      sessionStorage.removeItem("hd_registration_challenge");
      if (response.application || response.organization) {
        router.push(response.application ? "/application" : "/organization/pending");
        return;
      }
      setVerifiedData({ userId: data.userId, purpose: data.purpose });
      setMessage(copy("verified"));
    } catch (requestError) {
      setError(getUserFacingErrorMessage(requestError, copy("verifyFailed")));
    }
  };

  async function resend() {
    if (!registration || registration.availableAt > Date.now() || resending) return;
    setError(null);
    setResending(true);
    try {
      const response = await apiClient.post<{ retryAfterSeconds?: number }>(
        "/v1/auth/resend-otp",
        { identifier: registration.identifier, purpose: "verify_account" }
      );
      setRegistration({
        ...registration,
        availableAt: Date.now() + (response.retryAfterSeconds ?? 0) * 1000,
      });
    } catch (cause) {
      const details =
        cause instanceof ApiError
          ? (cause.raw as { retryAfterSeconds?: number } | undefined)
          : undefined;
      if (details?.retryAfterSeconds)
        setRegistration({
          ...registration,
          availableAt: Date.now() + details.retryAfterSeconds * 1000,
        });
      setError(getUserFacingErrorMessage(cause));
    } finally {
      setResending(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="shadow-clinical-2 rounded-hd-xlarge border-hd-border bg-hd-surface w-full max-w-md space-y-5 border p-6 sm:p-8"
      noValidate
    >
      <div className="text-center">
        <BrandEmblem size={52} className="mx-auto mb-2" />
        <PageHeader title={copy("securityCode")} size="compact" />
        <p className="text-hd-caption text-hd-text-disabled dark:text-hd-text-secondary mt-1">
          {copy("enterOtp")}
        </p>
      </div>

      {message && (
        <Alert className="border-hd-secondary/30 bg-hd-success-background text-hd-secondary dark:bg-hd-primary/30">
          <CheckCircle2 className="text-hd-secondary h-4 w-4 shrink-0" />
          <AlertDescription className="text-hd-caption space-y-2">
            <p className="font-medium">{message}</p>
            {verifiedData && verifiedData.purpose === "verify_account" && (
              <Link
                href="/login"
                className="rounded-hd-field bg-hd-secondary text-hd-caption text-hd-primary-foreground hover:bg-hd-success min-h-hd-target inline-flex items-center gap-1.5 px-3.5 py-1.5 font-bold shadow-xs transition-colors"
              >
                {copy("workspaceSignIn")}{" "}
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 rtl:rotate-180" />
              </Link>
            )}
            {verifiedData && verifiedData.purpose === "reset_password" && (
              <Link
                href={`/reset-password?userId=${encodeURIComponent(verifiedData.userId)}`}
                className="rounded-hd-field bg-hd-secondary text-hd-caption text-hd-primary-foreground hover:bg-hd-success min-h-hd-target inline-flex items-center gap-1.5 px-3.5 py-1.5 font-bold shadow-xs transition-colors"
              >
                {copy("setPassword")}{" "}
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 rtl:rotate-180" />
              </Link>
            )}
          </AlertDescription>
        </Alert>
      )}

      {registration && !verifiedData && (
        <Button
          type="button"
          variant="outline"
          disabled={resending || registration.availableAt > now}
          onClick={() => void resend()}
        >
          {registration.availableAt > now
            ? copy("cooldownResend", {
                seconds: String(Math.ceil((registration.availableAt - now) / 1000)),
              })
            : copy("resendOtp")}
        </Button>
      )}
      {error && (
        <Alert variant="destructive">
          <AlertDescription className="text-hd-caption">{error}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-1.5">
        <FormField
          id="otp-user-id"
          label={copy("userId")}
          required
          hint={copy("uuidHint")}
          error={errors.userId ? copy("validateId") : undefined}
        >
          <Input id="otp-user-id" dir="ltr" {...register("userId")} />
        </FormField>
      </div>

      <div className="space-y-1.5">
        <FormField
          id="otp-code"
          label={copy("sixDigit")}
          required
          error={errors.code ? copy("validateOtp") : undefined}
        >
          <OtpInput
            id="otp-code"
            inputMode="numeric"
            maxLength={6}
            placeholder="123456"
            className="text-hd-body text-center font-mono font-bold tracking-widest"
            autoComplete="one-time-code"
            {...register("code")}
          />
        </FormField>
      </div>

      <div className="space-y-1.5">
        <FormField
          id="otp-purpose"
          label={copy("purpose")}
          required
          error={errors.purpose ? copy("validateField") : undefined}
        >
          <Select
            id="otp-purpose"
            className="rounded-hd-field border-hd-border text-hd-small text-hd-text-primary dark:bg-hd-surface h-10 w-full border bg-transparent px-3"
            {...register("purpose")}
          >
            <option value="verify_account" className="bg-hd-surface text-hd-text-primary">
              {copy("activate")}
            </option>
            <option value="reset_password" className="bg-hd-surface text-hd-text-primary">
              {copy("resetVerification")}
            </option>
          </Select>
        </FormField>
      </div>

      <Button
        type="submit"
        disabled={!hydrated || isSubmitting}
        className="shadow-glow-aqua h-11 w-full gap-2 font-bold"
      >
        <KeyRound className="h-4 w-4" />
        {isSubmitting ? copy("verifying") : copy("securityCode")}
      </Button>

      <div className="text-hd-caption text-hd-secondary flex justify-between pt-1 font-semibold">
        <Link
          href="/login"
          className="min-h-hd-target inline-flex items-center hover:underline"
        >
          {copy("backToSignIn")}
        </Link>
        <Link
          href="/forgot-password"
          className="min-h-hd-target inline-flex items-center hover:underline"
        >
          {copy("newCode")}
        </Link>
      </div>
    </form>
  );
}

"use client";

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
import { Button } from "@/components/ui/button";
import { OtpInput } from "@/components/ui/auth-fields";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
      setMessage("Verification successful!");
    } catch (requestError) {
      setError(
        getUserFacingErrorMessage(
          requestError,
          "The verification code could not be verified. It may be expired or invalid."
        )
      );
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
      className="shadow-clinical-2 w-full max-w-md space-y-5 rounded-3xl border border-[rgba(11,60,120,0.1)] bg-white p-6 sm:p-8 dark:border-[#1E3046] dark:bg-[#111C2A]"
      noValidate
    >
      <div className="text-center">
        <BrandEmblem size={52} className="mx-auto mb-2" />
        <h1 className="text-2xl font-extrabold text-[#002654] dark:text-white">
          Verify Security Code
        </h1>
        <p className="mt-1 text-xs text-[#737781] dark:text-[#94A3B8]">
          Enter the 6-digit one-time code sent to your registered contact.
        </p>
      </div>

      {message && (
        <Alert className="border-[#00A896]/30 bg-[#edfbf8] text-[#006b5f] dark:bg-[#002654]/30 dark:text-[#0ED2B0]">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00A896]" />
          <AlertDescription className="space-y-2 text-xs">
            <p className="font-medium">{message}</p>
            {verifiedData && verifiedData.purpose === "verify_account" && (
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#00A896] px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#00875A]"
              >
                Sign In to Your Workspace <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
            {verifiedData && verifiedData.purpose === "reset_password" && (
              <Link
                href={`/reset-password?userId=${encodeURIComponent(verifiedData.userId)}`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#00A896] px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#00875A]"
              >
                Set New Password <ArrowRight className="h-3.5 w-3.5" />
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
          Resend verification code
        </Button>
      )}
      {error && (
        <Alert variant="destructive">
          <AlertDescription className="text-xs">{error}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="otp-user-id">Account User ID</Label>
        <Input
          id="otp-user-id"
          placeholder="UUID from registration (e.g. 92f7b889-...)"
          {...register("userId")}
        />
        {errors.userId && (
          <p className="text-xs text-[#BA1A1A]">{errors.userId.message}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="otp-code">6-Digit Verification Code</Label>
        <OtpInput
          id="otp-code"
          inputMode="numeric"
          maxLength={6}
          placeholder="123456"
          className="text-center font-mono text-base font-bold tracking-widest"
          autoComplete="one-time-code"
          {...register("code")}
        />
        {errors.code && <p className="text-xs text-[#BA1A1A]">{errors.code.message}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="otp-purpose">Verification Purpose</Label>
        <select
          id="otp-purpose"
          className="h-10 w-full rounded-lg border border-[#c3c6d1] bg-transparent px-3 text-sm text-[#121d27] dark:border-[#1E3046] dark:bg-[#111C2A] dark:text-[#f1f5f9]"
          {...register("purpose")}
        >
          <option
            value="verify_account"
            className="bg-white text-black dark:bg-[#111C2A] dark:text-white"
          >
            Account Activation (New Registration)
          </option>
          <option
            value="reset_password"
            className="bg-white text-black dark:bg-[#111C2A] dark:text-white"
          >
            Password Reset Verification
          </option>
        </select>
        {errors.purpose && (
          <p className="text-xs text-[#BA1A1A]">{errors.purpose.message}</p>
        )}
      </div>

      <Button
        type="submit"
        disabled={!hydrated || isSubmitting}
        className="shadow-glow-aqua h-11 w-full gap-2 font-bold"
      >
        <KeyRound className="h-4 w-4" />
        {isSubmitting ? "Verifying Code..." : "Verify Security Code"}
      </Button>

      <div className="flex justify-between pt-1 text-xs font-semibold text-[#006b5f]">
        <Link href="/login" className="hover:underline">
          &larr; Back to Sign In
        </Link>
        <Link href="/forgot-password" className="hover:underline">
          Request new code
        </Link>
      </div>
    </form>
  );
}

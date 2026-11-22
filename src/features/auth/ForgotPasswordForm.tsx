"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  RefreshCw,
} from "lucide-react";
import { z } from "zod";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { BrandEmblem } from "@/components/ui/brand-emblem";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAlert } from "@/components/ui/alert-system";
import { authService } from "./auth-service";
import { getUserFacingErrorMessage } from "@/lib/api-client";

const requestSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(3, "Please enter your registered email or phone number")
    .refine((val) => {
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
      const isPhone = /^\+?[0-9\-\s()]{7,20}$/.test(val);
      return isEmail || isPhone;
    }, "Enter a valid email address or phone number (e.g. +923001234567)"),
});

const resetSchema = z
  .object({
    code: z
      .string()
      .trim()
      .regex(/^\d{6}$/, "Verification code must be exactly 6 digits"),
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters long")
      .max(128, "Password cannot exceed 128 characters"),
    confirmPassword: z.string().min(8, "Confirm your new password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type RequestFormData = z.infer<typeof requestSchema>;
type ResetFormData = z.infer<typeof resetSchema>;

export interface ForgotPasswordFormProps {
  initialStep?: "request" | "reset";
  initialIdentifier?: string;
  initialUserId?: string;
}

export function ForgotPasswordForm({
  initialStep = "request",
  initialIdentifier = "",
  initialUserId = "",
}: ForgotPasswordFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const alert = useAlert();
  const [isResending, startResendTransition] = useTransition();

  const queryIdentifier = searchParams?.get("identifier") || "";
  const queryUserId = searchParams?.get("userId") || "";

  const [step, setStep] = useState<"request" | "reset" | "complete">(() => {
    if (initialStep === "reset") return "reset";
    if (queryIdentifier || queryUserId) return "reset";
    return "request";
  });

  const [identifier, setIdentifier] = useState<string>(() => {
    if (initialIdentifier) return initialIdentifier;
    if (queryIdentifier) return queryIdentifier;
    if (typeof window !== "undefined") {
      return window.sessionStorage.getItem("hd_password_reset_identifier") || "";
    }
    return "";
  });

  const [userId, setUserId] = useState<string>(() => {
    if (initialUserId) return initialUserId;
    if (queryUserId) return queryUserId;
    if (typeof window !== "undefined") {
      return window.sessionStorage.getItem("hd_password_reset_userId") || "";
    }
    return "";
  });

  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Form 1: Request Code
  const requestForm = useForm<RequestFormData>({
    resolver: zodResolver(requestSchema),
    defaultValues: {
      identifier: identifier || "",
    },
  });

  // Form 2: OTP + New Password
  const resetForm = useForm<ResetFormData>({
    resolver: zodResolver(resetSchema),
    defaultValues: {
      code: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  // Action: Step 1 Submit (Dispatch Code)
  const onRequestSubmit = async (data: RequestFormData) => {
    setError(null);
    try {
      const response = await authService.forgotPassword(data.identifier);
      setIdentifier(data.identifier);
      if (response.userId) {
        setUserId(response.userId);
      }

      if (typeof window !== "undefined") {
        window.sessionStorage.setItem("hd_password_reset_identifier", data.identifier);
        if (response.userId) {
          window.sessionStorage.setItem("hd_password_reset_userId", response.userId);
        }
      }

      alert.success(
        "Reset Code Sent",
        response.message || "A 6-digit recovery code has been sent to your contact."
      );

      // Seamlessly transition to Step 2 (OTP & New Password)
      setStep("reset");
    } catch (requestError) {
      const errorMsg = getUserFacingErrorMessage(
        requestError,
        "Password recovery request could not be processed. Please check your credentials."
      );
      setError(errorMsg);
      alert.error("Recovery Request Failed", errorMsg);
    }
  };

  // Action: Resend OTP Code
  const handleResendCode = () => {
    if (!identifier) {
      setStep("request");
      return;
    }

    startResendTransition(async () => {
      setError(null);
      try {
        const response = await authService.forgotPassword(identifier);
        if (response.userId) {
          setUserId(response.userId);
        }
        alert.info(
          "Code Resent",
          response.message || "A fresh 6-digit recovery code has been sent."
        );
      } catch (err) {
        const msg = getUserFacingErrorMessage(
          err,
          "Could not resend recovery code. Please try again in a few moments."
        );
        setError(msg);
        alert.error("Resend Failed", msg);
      }
    });
  };

  // Action: Step 2 Submit (Reset Password with OTP + New Password)
  const onResetSubmit = async (data: ResetFormData) => {
    setError(null);
    const targetUserId =
      userId && userId !== "00000000-0000-0000-0000-000000000000" ? userId : undefined;

    try {
      const response = await authService.resetPassword(
        targetUserId,
        data.code,
        data.newPassword,
        identifier
      );

      if (typeof window !== "undefined") {
        window.sessionStorage.removeItem("hd_password_reset_identifier");
        window.sessionStorage.removeItem("hd_password_reset_userId");
      }

      alert.success(
        "Password Updated",
        response.message || "Your password has been reset successfully. Please sign in."
      );

      setStep("complete");
    } catch (resetError) {
      const errorMsg = getUserFacingErrorMessage(
        resetError,
        "Your password could not be updated. The 6-digit code may be invalid or expired."
      );
      setError(errorMsg);
      alert.error("Reset Failed", errorMsg);
    }
  };

  return (
    <div className="w-full max-w-md">
      {/* STEP 1: Request Code (Email or Phone) */}
      {step === "request" && (
        <form
          onSubmit={requestForm.handleSubmit(onRequestSubmit)}
          className="shadow-clinical-2 space-y-5 rounded-3xl border border-[rgba(11,60,120,0.1)] bg-white p-6 sm:p-8 dark:border-[#1E3046] dark:bg-[#111C2A]"
          noValidate
        >
          <div className="text-center">
            <BrandEmblem size={52} className="mx-auto mb-2" />
            <h1 className="text-2xl font-extrabold tracking-tight text-[#002654] dark:text-white">
              Forgot your password?
            </h1>
            <p className="mt-1 text-xs text-[#434750] dark:text-[#94A3B8]">
              Enter your registered email or phone number to receive a 6-digit password
              recovery code.
            </p>
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertDescription className="text-xs">{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="forgot-identifier">Registered Email or Phone</Label>
            <Input
              id="forgot-identifier"
              type="text"
              autoComplete="username"
              placeholder="you@clinic.com or +923001234567"
              {...requestForm.register("identifier")}
            />
            {requestForm.formState.errors.identifier && (
              <p className="text-xs text-[#BA1A1A]">
                {requestForm.formState.errors.identifier.message}
              </p>
            )}
          </div>

          <Button
            type="submit"
            disabled={requestForm.formState.isSubmitting}
            className="shadow-glow-aqua h-11 w-full gap-2 font-bold"
          >
            <Mail className="h-4 w-4" />
            {requestForm.formState.isSubmitting
              ? "Dispatching Code..."
              : "Send Password Reset Code"}
          </Button>

          <div className="flex justify-between pt-1 text-xs font-semibold text-[#006b5f]">
            <Link href="/login" className="hover:underline">
              &larr; Back to Sign In
            </Link>
            <button
              type="button"
              onClick={() => {
                setError(null);
                setStep("reset");
              }}
              className="hover:underline"
            >
              Already have a code?
            </button>
          </div>
        </form>
      )}

      {/* STEP 2: Enter OTP & New Password */}
      {step === "reset" && (
        <form
          onSubmit={resetForm.handleSubmit(onResetSubmit)}
          className="shadow-clinical-2 space-y-5 rounded-3xl border border-[rgba(11,60,120,0.1)] bg-white p-6 sm:p-8 dark:border-[#1E3046] dark:bg-[#111C2A]"
          noValidate
        >
          <div className="text-center">
            <BrandEmblem size={52} className="mx-auto mb-2" />
            <h1 className="text-2xl font-extrabold tracking-tight text-[#002654] dark:text-white">
              Reset Your Password
            </h1>
            <p className="mt-1 text-xs text-[#434750] dark:text-[#94A3B8]">
              Enter the 6-digit code sent to your contact along with your new password.
            </p>
          </div>

          {identifier && (
            <div className="flex items-center justify-between rounded-xl bg-[#edfbf8] p-3 text-xs text-[#006b5f] dark:bg-[#002654]/40 dark:text-[#0ED2B0]">
              <div className="flex items-center gap-2 overflow-hidden">
                <Mail className="h-4 w-4 shrink-0 text-[#00A896]" />
                <span className="truncate">
                  Code sent to: <strong>{identifier}</strong>
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setStep("request");
                }}
                className="ml-2 shrink-0 font-bold underline hover:text-[#00875A]"
              >
                Change
              </button>
            </div>
          )}

          {error && (
            <Alert variant="destructive">
              <AlertDescription className="text-xs">{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="reset-code">6-Digit Recovery Code (OTP)</Label>
            <Input
              id="reset-code"
              inputMode="numeric"
              maxLength={6}
              placeholder="123456"
              autoFocus
              className="text-center font-mono text-base font-bold tracking-widest"
              {...resetForm.register("code")}
            />
            {resetForm.formState.errors.code && (
              <p className="text-xs text-[#BA1A1A]">
                {resetForm.formState.errors.code.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="reset-new-password">New Password</Label>
            <div className="relative">
              <Input
                id="reset-new-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Minimum 8 characters"
                className="pr-10"
                {...resetForm.register("newPassword")}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            {resetForm.formState.errors.newPassword && (
              <p className="text-xs text-[#BA1A1A]">
                {resetForm.formState.errors.newPassword.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="reset-confirm-password">Confirm New Password</Label>
            <div className="relative">
              <Input
                id="reset-confirm-password"
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Re-enter your new password"
                className="pr-10"
                {...resetForm.register("confirmPassword")}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                aria-label={
                  showConfirmPassword ? "Hide confirm password" : "Show confirm password"
                }
              >
                {showConfirmPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            {resetForm.formState.errors.confirmPassword && (
              <p className="text-xs text-[#BA1A1A]">
                {resetForm.formState.errors.confirmPassword.message}
              </p>
            )}
          </div>

          <Button
            type="submit"
            disabled={resetForm.formState.isSubmitting}
            className="shadow-glow-aqua h-11 w-full gap-2 font-bold"
          >
            <Lock className="h-4 w-4" />
            {resetForm.formState.isSubmitting
              ? "Updating Password..."
              : "Set New Password"}
          </Button>

          <div className="flex items-center justify-between pt-1 text-xs font-semibold text-[#006b5f]">
            <Link href="/login" className="hover:underline">
              &larr; Back to Sign In
            </Link>
            <button
              type="button"
              disabled={isResending}
              onClick={handleResendCode}
              className="inline-flex items-center gap-1 hover:underline disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isResending ? "animate-spin" : ""}`} />
              {isResending ? "Resending..." : "Resend code"}
            </button>
          </div>
        </form>
      )}

      {/* STEP 3: Complete Success State */}
      {step === "complete" && (
        <div className="shadow-clinical-2 space-y-5 rounded-3xl border border-[rgba(11,60,120,0.1)] bg-white p-6 text-center sm:p-8 dark:border-[#1E3046] dark:bg-[#111C2A]">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#edfbf8] dark:bg-[#002654]/40">
            <CheckCircle2 className="h-10 w-10 text-[#00A896]" />
          </div>

          <h2 className="text-2xl font-extrabold tracking-tight text-[#002654] dark:text-white">
            Password Reset Complete
          </h2>

          <p className="text-xs text-[#434750] dark:text-[#94A3B8]">
            Your password has been successfully updated. All active sessions have been
            secured, and you can now sign in with your new credentials.
          </p>

          <Button
            type="button"
            onClick={() => router.push("/login")}
            className="shadow-glow-aqua h-11 w-full gap-2 font-bold"
          >
            Sign In with New Password <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      )}

      <Link
        href="/"
        className="mt-5 flex items-center justify-center gap-1 text-xs font-semibold text-[#006b5f] hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to home
      </Link>
    </div>
  );
}

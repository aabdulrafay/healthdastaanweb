"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowRight, CheckCircle2, Lock } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BrandEmblem } from "@/components/ui/brand-emblem";
import { authService } from "./auth-service";
import { getUserFacingErrorMessage } from "@/lib/api-client";

const schema = z.object({
  userId: z.string().trim().min(1, "Account ID (UUID) is required"),
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Verification code must be exactly 6 digits"),
  newPassword: z
    .string()
    .min(8, "New password must be at least 8 characters long")
    .max(128, "Password cannot exceed 128 characters"),
});

type FormData = z.infer<typeof schema>;

export function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const initialUserId = searchParams.get("userId") || "";

  const [resetSuccess, setResetSuccess] = useState(false);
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
      newPassword: "",
    },
  });

  const onSubmit = async (data: FormData) => {
    setMessage(null);
    setError(null);
    try {
      const response = await authService.resetPassword(
        data.userId,
        data.code,
        data.newPassword
      );
      setResetSuccess(true);
      setMessage(
        response.message ||
          "Password reset successful. All active sessions have been terminated."
      );
    } catch (requestError) {
      setError(
        getUserFacingErrorMessage(
          requestError,
          "Your password could not be updated. The code may be expired."
        )
      );
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="shadow-clinical-2 w-full max-w-md space-y-5 rounded-3xl border border-[rgba(11,60,120,0.1)] bg-white p-6 sm:p-8 dark:border-[#1E3046] dark:bg-[#111C2A]"
      noValidate
    >
      <div className="text-center">
        <BrandEmblem size={52} className="mx-auto mb-2" />
        <h1 className="text-2xl font-extrabold text-[#002654] dark:text-white">
          Create New Password
        </h1>
        <p className="mt-1 text-xs text-[#737781] dark:text-[#94A3B8]">
          Enter your verification code and set your updated security credentials.
        </p>
      </div>

      {message && (
        <Alert className="border-[#00A896]/30 bg-[#edfbf8] text-[#006b5f] dark:bg-[#002654]/30 dark:text-[#0ED2B0]">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00A896]" />
          <AlertDescription className="space-y-2 text-xs">
            <p className="font-medium">{message}</p>
            {resetSuccess && (
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#00A896] px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#00875A]"
              >
                Sign In With New Password <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </AlertDescription>
        </Alert>
      )}

      {error && (
        <Alert variant="destructive">
          <AlertDescription className="text-xs">{error}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="reset-user-id">Account User ID</Label>
        <Input
          id="reset-user-id"
          placeholder="UUID from recovery notice (e.g. 92f7b889-...)"
          {...register("userId")}
        />
        {errors.userId && (
          <p className="text-xs text-[#BA1A1A]">{errors.userId.message}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="reset-code">6-Digit Recovery Code</Label>
        <Input
          id="reset-code"
          inputMode="numeric"
          maxLength={6}
          placeholder="123456"
          className="text-center font-mono text-base font-bold tracking-widest"
          {...register("code")}
        />
        {errors.code && <p className="text-xs text-[#BA1A1A]">{errors.code.message}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="reset-password">New Password</Label>
        <Input
          id="reset-password"
          type="password"
          autoComplete="new-password"
          placeholder="Minimum 8 characters"
          {...register("newPassword")}
        />
        {errors.newPassword && (
          <p className="text-xs text-[#BA1A1A]">{errors.newPassword.message}</p>
        )}
      </div>

      <Button
        type="submit"
        disabled={isSubmitting}
        className="shadow-glow-aqua h-11 w-full gap-2 font-bold"
      >
        <Lock className="h-4 w-4" />
        {isSubmitting ? "Updating Password..." : "Set New Password"}
      </Button>

      <div className="flex justify-between pt-1 text-xs font-semibold text-[#006b5f]">
        <Link href="/login" className="hover:underline">
          &larr; Back to Sign In
        </Link>
        <Link href="/forgot-password" className="hover:underline">
          Resend recovery code
        </Link>
      </div>
    </form>
  );
}

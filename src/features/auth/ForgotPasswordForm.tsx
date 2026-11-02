"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, CheckCircle2, Mail } from "lucide-react";
import { z } from "zod";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { BrandEmblem } from "@/components/ui/brand-emblem";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authService } from "./auth-service";
import { getUserFacingErrorMessage } from "@/lib/api-client";

const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .min(3, "Please enter your registered email or phone number")
    .refine((val) => {
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
      const isPhone = /^\+?[0-9\-\s()]{7,20}$/.test(val);
      return isEmail || isPhone;
    }, "Enter a valid email address or phone number (e.g. +923001234567)"),
});

type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

export function ForgotPasswordForm() {
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submittedIdentifier, setSubmittedIdentifier] = useState<string>("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (data: ForgotPasswordFormData) => {
    setMessage(null);
    setError(null);
    try {
      const response = await authService.forgotPassword(data.email);
      setSubmittedIdentifier(data.email);
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem("hd_password_reset_identifier", data.email);
        if (response.userId) {
          window.sessionStorage.setItem("hd_password_reset_userId", response.userId);
        }
      }
      setMessage(response.message);
    } catch (requestError) {
      setError(
        getUserFacingErrorMessage(
          requestError,
          "Password recovery request could not be processed."
        )
      );
    }
  };

  return (
    <div className="w-full max-w-md">
      <form
        onSubmit={handleSubmit(onSubmit)}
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
            reset code.
          </p>
        </div>

        {message && (
          <Alert className="border-[#00A896]/30 bg-[#edfbf8] text-[#006b5f] dark:bg-[#002654]/30 dark:text-[#0ED2B0]">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00A896]" />
            <AlertDescription className="space-y-2 text-xs">
              <p className="font-medium">{message}</p>
              <Link
                href={
                  submittedIdentifier
                    ? `/reset-password?identifier=${encodeURIComponent(submittedIdentifier)}`
                    : "/reset-password"
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#00A896] px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#00875A]"
              >
                Enter Reset Code Now <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </AlertDescription>
          </Alert>
        )}

        {error && (
          <Alert variant="destructive">
            <AlertDescription className="text-xs">{error}</AlertDescription>
          </Alert>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="forgot-email">Registered Email or Phone</Label>
          <Input
            id="forgot-email"
            type="text"
            autoComplete="username"
            placeholder="you@clinic.com or +923001234567"
            {...register("email")}
          />
          {errors.email && (
            <p className="text-xs text-[#BA1A1A]">{errors.email.message}</p>
          )}
        </div>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="shadow-glow-aqua h-11 w-full gap-2 font-bold"
        >
          <Mail className="h-4 w-4" />
          {isSubmitting ? "Dispatching Code..." : "Send Password Reset Code"}
        </Button>

        <div className="flex justify-between pt-1 text-xs font-semibold text-[#006b5f]">
          <Link href="/login" className="hover:underline">
            &larr; Back to Sign In
          </Link>
          <Link href="/reset-password" className="hover:underline">
            Already have a code?
          </Link>
        </div>
      </form>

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

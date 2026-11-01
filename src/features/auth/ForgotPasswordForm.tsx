"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Mail } from "lucide-react";
import { z } from "zod";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { BrandEmblem } from "@/components/ui/brand-emblem";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authService } from "./auth-service";
import { getUserFacingErrorMessage } from "@/lib/api-client";

const forgotPasswordSchema = z.object({
  email: z.string().trim().min(3, "Enter your email or phone number"),
});

type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

export function ForgotPasswordForm() {
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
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
      setMessage(response.message);
    } catch (requestError) {
      setError(
        getUserFacingErrorMessage(
          requestError,
          "Password recovery could not be completed."
        )
      );
    }
  };

  return (
    <div className="w-full max-w-md">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="shadow-clinical-2 space-y-5 rounded-2xl border border-[rgba(11,60,120,0.1)] bg-white p-6 sm:p-8 dark:border-[#1E3046] dark:bg-[#111C2A]"
        noValidate
      >
        <div className="text-center">
          <BrandEmblem size={52} className="mx-auto mb-2" />
          <h1 className="text-2xl font-extrabold tracking-tight text-[#002654] dark:text-white">
            Forgot your password?
          </h1>
          <p className="mt-1 text-xs text-[#434750] dark:text-[#94A3B8]">
            Enter your email and we&apos;ll help you get back into your account.
          </p>
        </div>

        {message && (
          <Alert>
            <AlertDescription>{message}</AlertDescription>
          </Alert>
        )}
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="forgot-email">Email or phone</Label>
          <Input
            id="forgot-email"
            type="text"
            autoComplete="username"
            placeholder="you@example.com or +92..."
            {...register("email")}
          />
          {errors.email && (
            <p className="text-xs text-[#BA1A1A]">{errors.email.message}</p>
          )}
        </div>

        <Button type="submit" disabled={isSubmitting} className="h-11 w-full gap-2">
          <Mail className="h-4 w-4" />
          Send recovery link
        </Button>

        <p className="text-center text-xs text-[#737781]">
          Remembered your password?{" "}
          <Link href="/login" className="font-bold text-[#006b5f] hover:underline">
            Sign in
          </Link>
        </p>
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

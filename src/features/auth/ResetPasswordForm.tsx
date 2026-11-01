"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authService } from "./auth-service";
import { getUserFacingErrorMessage } from "@/lib/api-client";

const schema = z.object({
  userId: z.string().trim().min(1, "Enter your account ID"),
  code: z.string().regex(/^\d{6}$/, "Enter the 6-digit code"),
  newPassword: z.string().min(8, "Use at least 8 characters"),
});

type FormData = z.infer<typeof schema>;

export function ResetPasswordForm() {
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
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
      setMessage(response.message);
    } catch (requestError) {
      setError(
        getUserFacingErrorMessage(requestError, "Your password could not be changed.")
      );
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="shadow-clinical-2 w-full max-w-md space-y-5 rounded-3xl border border-[rgba(11,60,120,0.1)] bg-white p-6 sm:p-8 dark:border-[#1E3046] dark:bg-[#111C2A]"
    >
      <div>
        <h1 className="text-2xl font-extrabold text-[#002654] dark:text-white">
          Create a new password
        </h1>
        <p className="mt-2 text-sm text-[#737781] dark:text-[#94A3B8]">
          Use the code from your password recovery message.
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
        <Label htmlFor="reset-user-id">Account ID</Label>
        <Input id="reset-user-id" {...register("userId")} />
        {errors.userId && (
          <p className="text-xs text-[#BA1A1A]">{errors.userId.message}</p>
        )}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="reset-code">Verification code</Label>
        <Input id="reset-code" inputMode="numeric" maxLength={6} {...register("code")} />
        {errors.code && <p className="text-xs text-[#BA1A1A]">{errors.code.message}</p>}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="reset-password">New password</Label>
        <Input
          id="reset-password"
          type="password"
          autoComplete="new-password"
          {...register("newPassword")}
        />
        {errors.newPassword && (
          <p className="text-xs text-[#BA1A1A]">{errors.newPassword.message}</p>
        )}
      </div>
      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? "Saving..." : "Set new password"}
      </Button>
    </form>
  );
}

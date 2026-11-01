"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { AlertCircle, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { BrandEmblem } from "@/components/ui/brand-emblem";
import { loginSchema, LoginFormData } from "./login-schema";
import { authService } from "./auth-service";
import { getUserFacingErrorMessage } from "@/lib/api-client";

export function LoginForm() {
  const t = useTranslations("login");
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (data: LoginFormData) => {
    setServerError(null);
    try {
      const result = await authService.login(data);
      if (result.success && result.user) {
        authService.setPortalRole(result.user.role);
        router.push(`/${result.user.role}`);
      } else {
        setServerError(result.error || "Authentication failed");
      }
    } catch (error) {
      setServerError(getUserFacingErrorMessage(error, "Sign-in could not be completed."));
    }
  };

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
        {serverError && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{serverError}</AlertDescription>
          </Alert>
        )}
        <div className="space-y-1.5">
          <Label htmlFor="email">Email or phone</Label>
          <Input
            id="email"
            type="text"
            autoComplete="username"
            placeholder="you@example.com or +92..."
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
          disabled={isSubmitting}
          className="shadow-glow-aqua h-11 w-full text-sm font-bold"
        >
          {isSubmitting ? t("signingIn") : t("submitButton")}
        </Button>
        <div className="flex justify-between text-xs font-semibold text-[#006b5f]">
          <Link href="/forgot-password" className="hover:underline">
            Forgot password?
          </Link>
          <Link href="/doctor/signup" className="hover:underline">
            Register as a practitioner
          </Link>
        </div>
        <div className="flex items-center gap-2 rounded-lg bg-[#edf4ff] p-3 text-[11px] leading-relaxed text-[#1f3d6b] dark:bg-[#162436] dark:text-[#abc7fe]">
          <Lock className="h-4 w-4 shrink-0 text-[#00A896]" />
          <span>{t("notice")}</span>
        </div>
      </form>
    </div>
  );
}

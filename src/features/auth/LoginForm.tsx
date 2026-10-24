"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import {
  ShieldCheck,
  Stethoscope,
  Building2,
  UserCog,
  LogOut,
  AlertCircle,
  Lock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { BrandEmblem } from "@/components/ui/brand-emblem";
import { loginSchema, LoginFormData } from "./login-schema";
import { authService } from "./auth-service";
import { UserRole } from "@/types";

export function LoginForm() {
  const t = useTranslations("login");
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [activeMockRole, setActiveMockRole] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    setServerError(null);
    try {
      const result = await authService.login(data);
      if (result.success && result.user) {
        authService.setDevMockRole(result.user.role);
        router.push(`/${result.user.role}`);
      } else {
        setServerError(result.error || "Authentication failed");
      }
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "Unexpected error during login"
      );
    }
  };

  const handleQuickRoleSelect = (role: UserRole) => {
    authService.setDevMockRole(role);
    setActiveMockRole(role);
    router.push(`/${role}`);
  };

  const handleClearRole = () => {
    authService.clearDevMockRole();
    setActiveMockRole(null);
  };

  return (
    <div className="w-full max-w-md space-y-6">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="shadow-clinical-2 space-y-5 rounded-2xl border border-[rgba(11,60,120,0.1)] bg-white p-6 sm:p-8 dark:border-[#1E3046] dark:bg-[#111C2A]"
        noValidate
        id="login-form"
      >
        <div className="flex flex-col items-center space-y-2 text-center">
          <BrandEmblem size={52} className="mb-1" />
          <h1 className="text-2xl font-extrabold tracking-tight text-[#002654] dark:text-white">
            {t("title")}
          </h1>
          <p className="text-xs text-[#434750] dark:text-[#94A3B8]">{t("subtitle")}</p>
        </div>

        {serverError && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{serverError}</AlertDescription>
          </Alert>
        )}

        <div className="space-y-1.5">
          <Label
            htmlFor="email"
            className="font-semibold text-[#002654] dark:text-[#F1F5F9]"
          >
            {t("emailLabel")}
          </Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder={t("emailPlaceholder")}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : undefined}
            {...register("email")}
          />
          {errors.email && (
            <p id="email-error" className="text-xs font-semibold text-[#BA1A1A]">
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="password"
            className="font-semibold text-[#002654] dark:text-[#F1F5F9]"
          >
            {t("passwordLabel")}
          </Label>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            placeholder={t("passwordPlaceholder")}
            aria-invalid={!!errors.password}
            aria-describedby={errors.password ? "password-error" : undefined}
            {...register("password")}
          />
          {errors.password && (
            <p id="password-error" className="text-xs font-semibold text-[#BA1A1A]">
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

        <div className="flex items-center gap-2 rounded-lg bg-[#edf4ff] p-3 text-[11px] leading-relaxed text-[#1f3d6b] dark:bg-[#162436] dark:text-[#abc7fe]">
          <Lock className="h-4 w-4 shrink-0 text-[#00A896]" />
          <span>{t("notice")}</span>
        </div>
      </form>

      {/* Developer Mock Quick-Switcher Card */}
      <div className="shadow-clinical-1 rounded-2xl border border-[rgba(0,168,150,0.3)] bg-gradient-to-br from-white to-[#edf4ff] p-5 dark:border-[#1E3046] dark:from-[#111C2A] dark:to-[#162436]">
        <div className="flex items-center gap-2 text-[#002654] dark:text-white">
          <ShieldCheck className="h-4 w-4 text-[#00A896]" />
          <h2 className="text-xs font-bold tracking-wider uppercase">
            {t("devMockTitle")}
          </h2>
        </div>
        <p className="mt-1 text-xs text-[#434750] dark:text-[#94A3B8]">
          {t("devMockSubtitle")}
        </p>

        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
          <button
            type="button"
            id="dev-role-doctor"
            onClick={() => handleQuickRoleSelect("doctor")}
            className="hover:shadow-clinical-1 flex items-center justify-center gap-1.5 rounded-lg border border-[rgba(0,135,90,0.25)] bg-white px-3 py-2 text-xs font-semibold text-[#00875A] shadow-xs transition-all hover:bg-[rgba(0,135,90,0.08)] active:scale-95 dark:bg-[#111C2A] dark:text-[#10B981]"
          >
            <Stethoscope className="h-3.5 w-3.5" />
            <span>Doctor</span>
          </button>

          <button
            type="button"
            id="dev-role-org"
            onClick={() => handleQuickRoleSelect("org")}
            className="hover:shadow-clinical-1 flex items-center justify-center gap-1.5 rounded-lg border border-[rgba(0,168,150,0.25)] bg-white px-3 py-2 text-xs font-semibold text-[#006b5f] shadow-xs transition-all hover:bg-[rgba(0,168,150,0.08)] active:scale-95 dark:bg-[#111C2A] dark:text-[#0ED2B0]"
          >
            <Building2 className="h-3.5 w-3.5" />
            <span>Org Admin</span>
          </button>

          <button
            type="button"
            id="dev-role-admin"
            onClick={() => handleQuickRoleSelect("admin")}
            className="hover:shadow-clinical-1 flex items-center justify-center gap-1.5 rounded-lg border border-[rgba(11,60,120,0.2)] bg-white px-3 py-2 text-xs font-semibold text-[#002654] shadow-xs transition-all hover:bg-[#edf4ff] active:scale-95 dark:bg-[#111C2A] dark:text-[#abc7fe]"
          >
            <UserCog className="h-3.5 w-3.5" />
            <span>Admin</span>
          </button>
        </div>

        <div className="mt-3.5 flex items-center justify-between border-t border-[rgba(11,60,120,0.08)] pt-2.5 text-xs dark:border-[#1E3046]">
          <span className="text-[#434750] dark:text-[#94A3B8]">
            Active Role:{" "}
            <strong className="font-mono text-[#002654] dark:text-white">
              {activeMockRole || "none"}
            </strong>
          </span>
          <button
            type="button"
            onClick={handleClearRole}
            className="flex items-center gap-1 font-semibold text-[#737781] transition-colors hover:text-[#BA1A1A]"
          >
            <LogOut className="h-3 w-3" />
            {t("devMockClear")}
          </button>
        </div>
      </div>
    </div>
  );
}

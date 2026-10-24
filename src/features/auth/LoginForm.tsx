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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
        className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900"
        noValidate
        id="login-form"
      >
        <div className="space-y-1 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {t("title")}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{t("subtitle")}</p>
        </div>

        {serverError && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{serverError}</AlertDescription>
          </Alert>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="email">{t("emailLabel")}</Label>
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
            <p id="email-error" className="text-xs font-medium text-red-600">
              {errors.email.message}
            </p>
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
            aria-describedby={errors.password ? "password-error" : undefined}
            {...register("password")}
          />
          {errors.password && (
            <p id="password-error" className="text-xs font-medium text-red-600">
              {errors.password.message}
            </p>
          )}
        </div>

        <Button
          type="submit"
          id="login-submit-button"
          disabled={isSubmitting}
          className="w-full"
        >
          {isSubmitting ? t("signingIn") : t("submitButton")}
        </Button>

        <p className="pt-2 text-center text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          {t("notice")}
        </p>
      </form>

      {/* Developer Mock Quick-Switcher */}
      <div className="rounded-xl border border-dashed border-amber-300 bg-amber-50/60 p-4 dark:border-amber-900/60 dark:bg-amber-950/20">
        <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <h2 className="text-xs font-bold tracking-wider uppercase">
            {t("devMockTitle")}
          </h2>
        </div>
        <p className="mt-1 text-xs text-amber-700/90 dark:text-amber-400/90">
          {t("devMockSubtitle")}
        </p>

        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            id="dev-role-doctor"
            onClick={() => handleQuickRoleSelect("doctor")}
            className="flex items-center justify-center gap-1.5 text-xs hover:border-blue-400 hover:text-blue-700"
          >
            <Stethoscope className="h-3.5 w-3.5" />
            <span>Doctor</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            id="dev-role-org"
            onClick={() => handleQuickRoleSelect("org")}
            className="flex items-center justify-center gap-1.5 text-xs hover:border-emerald-400 hover:text-emerald-700"
          >
            <Building2 className="h-3.5 w-3.5" />
            <span>Org Admin</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            id="dev-role-admin"
            onClick={() => handleQuickRoleSelect("admin")}
            className="flex items-center justify-center gap-1.5 text-xs hover:border-purple-400 hover:text-purple-700"
          >
            <UserCog className="h-3.5 w-3.5" />
            <span>Admin</span>
          </Button>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-amber-200/60 pt-2 text-xs dark:border-amber-900/40">
          <span className="text-slate-600 dark:text-slate-400">
            Current mock role:{" "}
            <strong className="font-mono text-slate-800 dark:text-slate-200">
              {activeMockRole || "none"}
            </strong>
          </span>
          <button
            type="button"
            onClick={handleClearRole}
            className="flex items-center gap-1 font-medium text-slate-600 hover:text-red-600"
          >
            <LogOut className="h-3 w-3" />
            {t("devMockClear")}
          </button>
        </div>
      </div>
    </div>
  );
}

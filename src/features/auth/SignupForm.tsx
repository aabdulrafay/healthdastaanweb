"use client";
import { FormField, Select, PasswordField } from "@/components/ui/auth-fields";
import { Input } from "@/components/ui/input";

import { PageHeader } from "@/components/ui/states";
import { Button } from "@/components/ui/button";

import { useTranslations } from "next-intl";

import { useHydrated } from "@/lib/use-hydrated";

import { rememberRegistration } from "@/features/auth/registration-challenge";

import { optionalMobilePhone, strongPassword } from "@/features/auth/field-rules";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, CheckCircle2, Stethoscope } from "lucide-react";
import { z } from "zod";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { BrandEmblem } from "@/components/ui/brand-emblem";
import { authService } from "./auth-service";
import { getUserFacingErrorMessage } from "@/lib/api-client";
import type { PractitionerCategory } from "./auth-contracts";

const practitionerCategories: Array<{ value: PractitionerCategory; label: string }> = [
  { value: "general_physician", label: "General Physician" },
  { value: "psychiatrist", label: "Consultant Psychiatrist" },
  { value: "clinical_psychologist", label: "Clinical Psychologist" },
  { value: "counselling_psychologist", label: "Counselling Psychologist" },
  { value: "psychotherapist", label: "Psychotherapist" },
  { value: "counselor", label: "Counselor" },
  { value: "psychiatric_nurse", label: "Psychiatric Nurse" },
  { value: "psychiatric_social_worker", label: "Psychiatric Social Worker" },
  { value: "child_adolescent_specialist", label: "Child & Adolescent Specialist" },
  { value: "couples_family_therapist", label: "Couples & Family Therapist" },
  { value: "addiction_counselor", label: "Addiction Counselor" },
  { value: "occupational_therapist", label: "Occupational Therapist" },
  { value: "peer_support_worker", label: "Peer Support Worker" },
  { value: "school_counselor", label: "School Counselor" },
];

const schema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name"),
  email: z.string().trim().toLowerCase().email("Enter a valid professional email"),
  phone: optionalMobilePhone,
  password: strongPassword,
  registrationNumber: z.string().trim().min(2, "Enter your registration/license number"),
  category: z.string().trim().min(1, "Select your professional category"),
  qualification: z.string().trim().optional(),
  bio: z.string().trim().optional(),
  acceptedTerms: z.boolean().refine((value) => value, "Please accept the terms"),
});

type FormData = z.infer<typeof schema>;

export function SignupForm() {
  const copy = useTranslations("authCopy");
  const hydrated = useHydrated();
  const [createdUserId, setCreatedUserId] = useState<string | null>(null);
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
      acceptedTerms: false,
      category: "general_physician",
    },
  });

  const onSubmit = async (data: FormData) => {
    setMessage(null);
    setError(null);
    try {
      const response = await authService.registerPractitioner({
        fullName: data.fullName,
        email: data.email,
        phone: data.phone || undefined,
        password: data.password,
        registrationNumber: data.registrationNumber,
        category: data.category as PractitionerCategory,
        qualification: data.qualification || undefined,
        bio: data.bio || undefined,
        acceptedTerms: data.acceptedTerms,
        nationality_code: "PK",
        registrationCountry: "PK",
        registrationAuthority: "PMDC",
      });
      rememberRegistration(
        response.challengeId,
        data.email,
        response.retryAfterSeconds ?? 0
      );
      setCreatedUserId(response.challengeId);
      setMessage(copy("signupSent"));
    } catch (requestError) {
      setError(getUserFacingErrorMessage(requestError, copy("registerFailed")));
    }
  };

  return (
    <div className="w-full max-w-lg">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="shadow-clinical-2 rounded-hd-xlarge border-hd-border bg-hd-surface space-y-5 border p-6 sm:p-8"
        noValidate
      >
        <div className="text-center">
          <BrandEmblem size={52} className="mx-auto mb-2" />
          <p className="text-hd-caption text-hd-secondary font-bold tracking-[0.2em] uppercase">
            {copy("doctorOnboarding")}
          </p>
          <PageHeader title={copy("join")} size="compact" className="mt-2" />
          <p className="text-hd-small text-hd-text-secondary mt-1">{copy("create")}</p>
        </div>

        {message && (
          <Alert className="border-hd-secondary/30 bg-hd-success-background text-hd-secondary dark:bg-hd-primary/30">
            <CheckCircle2 className="text-hd-secondary h-4 w-4 shrink-0" />
            <AlertDescription className="space-y-2">
              <p className="font-medium">{message}</p>
              {createdUserId && (
                <Link
                  href={`/verify-otp?challengeId=${encodeURIComponent(createdUserId)}&purpose=verify_account`}
                  className="rounded-hd-field bg-hd-secondary text-hd-caption text-hd-primary-foreground hover:bg-hd-success min-h-hd-target inline-flex items-center gap-1.5 px-3.5 py-1.5 font-bold shadow-xs transition-colors"
                >
                  {copy("verifyNow")}{" "}
                  <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 rtl:rotate-180" />
                </Link>
              )}
            </AlertDescription>
          </Alert>
        )}

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <FormField
              id="signup-fullName"
              label={copy("fullName")}
              required
              error={errors.fullName ? copy("validateName") : undefined}
            >
              <Input
                id="signup-fullName"
                placeholder="Dr. Ali Raza"
                {...register("fullName")}
              />
            </FormField>
          </div>

          <div className="space-y-1.5">
            <FormField
              id="signup-email"
              label={copy("professionalEmail")}
              required
              error={errors.email ? copy("validateProfessionalEmail") : undefined}
            >
              <Input
                id="signup-email"
                dir="ltr"
                type="email"
                placeholder="dr.ali@example.com"
                {...register("email")}
              />
            </FormField>
          </div>

          <div className="space-y-1.5">
            <FormField
              id="signup-phone"
              label={copy("phoneOptional")}
              hint={copy("phoneExample")}
              error={errors.phone ? copy("validateMobile") : undefined}
            >
              <Input id="signup-phone" dir="ltr" type="tel" {...register("phone")} />
            </FormField>
          </div>

          <div className="space-y-1.5">
            <FormField
              id="signup-regNum"
              label={copy("license")}
              required
              error={errors.registrationNumber ? copy("validateLicense") : undefined}
            >
              <Input
                id="signup-regNum"
                dir="ltr"
                placeholder="12345-P"
                {...register("registrationNumber")}
              />
            </FormField>
          </div>

          <div className="space-y-1.5">
            <FormField
              id="signup-category"
              label={copy("specialty")}
              required
              error={errors.category ? copy("validateCategory") : undefined}
            >
              <Select
                id="signup-category"
                className="rounded-hd-field border-hd-border text-hd-small text-hd-text-primary dark:bg-hd-surface h-10 w-full border bg-transparent px-3"
                {...register("category")}
              >
                {practitionerCategories.map((c) => (
                  <option
                    key={c.value}
                    value={c.value}
                    className="bg-hd-surface dark:text-hd-text-primary text-black"
                  >
                    {copy(c.value)}
                  </option>
                ))}
              </Select>
            </FormField>
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <FormField
              id="signup-qualification"
              label={copy("qualifications")}
              error={errors.qualification ? copy("validateField") : undefined}
            >
              <Input
                id="signup-qualification"
                placeholder="MBBS, FCPS (Psychiatry), MRCP"
                {...register("qualification")}
              />
            </FormField>
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <FormField
              id="signup-password"
              label={copy("accountPassword")}
              required
              hint={copy("passwordFullHint")}
              error={errors.password ? copy("validatePassword") : undefined}
            >
              <PasswordField
                id="signup-password"
                type="password"
                autoComplete="new-password"
                {...register("password")}
              />
            </FormField>
          </div>
        </div>

        <label className="text-hd-caption text-hd-text-secondary min-h-hd-target flex items-center gap-2">
          <input
            type="checkbox"
            aria-required="true"
            aria-invalid={Boolean(errors.acceptedTerms)}
            aria-describedby={errors.acceptedTerms ? "signup-terms-error" : undefined}
            className="accent-hd-secondary mt-0.5"
            {...register("acceptedTerms")}
          />
          <span>{copy("agree")}</span>
        </label>
        {errors.acceptedTerms && (
          <p
            id="signup-terms-error"
            role="alert"
            className="text-hd-caption text-hd-danger"
          >
            {copy("validateTerms")}
          </p>
        )}

        <Button
          type="submit"
          disabled={!hydrated || isSubmitting}
          className="shadow-glow-aqua h-11 w-full gap-2 font-bold"
        >
          <Stethoscope className="h-4 w-4" />
          {isSubmitting ? copy("submittingSignup") : copy("registerButton")}
        </Button>

        <div className="text-hd-caption text-hd-text-disabled flex flex-col gap-2 pt-1 text-center">
          <p>
            {copy("insteadFacility")}{" "}
            <Link
              href="/org/signup"
              className="text-hd-secondary min-h-hd-target inline-flex items-center font-bold hover:underline"
            >
              {copy("facilitySignup")}
            </Link>
          </p>
          <p>
            {copy("existingAccount")}{" "}
            <Link
              href="/login"
              className="text-hd-secondary min-h-hd-target inline-flex items-center font-bold hover:underline"
            >
              {copy("signIn")}
            </Link>
          </p>
        </div>
      </form>

      <Link
        href="/"
        className="text-hd-caption text-hd-secondary min-h-hd-target mt-5 flex items-center justify-center gap-1 font-semibold hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5 rtl:rotate-180" />
        {copy("home")}
      </Link>
    </div>
  );
}

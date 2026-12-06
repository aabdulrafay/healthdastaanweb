"use client";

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
import { Button } from "@/components/ui/button";
import { PasswordField, Select } from "@/components/ui/auth-fields";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  const hydrated = useHydrated();
  const [createdUserId, setCreatedUserId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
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
      setMessage("Practitioner account registered successfully. Please verify your OTP.");
    } catch (requestError) {
      setError(
        getUserFacingErrorMessage(requestError, "Registration could not be completed.")
      );
    }
  };

  return (
    <div className="w-full max-w-lg">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="shadow-clinical-2 space-y-5 rounded-3xl border border-[rgba(11,60,120,0.1)] bg-white p-6 sm:p-8 dark:border-[#1E3046] dark:bg-[#111C2A]"
        noValidate
      >
        <div className="text-center">
          <BrandEmblem size={52} className="mx-auto mb-2" />
          <p className="text-xs font-bold tracking-[0.2em] text-[#00A896] uppercase">
            Doctor & Specialist Onboarding
          </p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#002654] dark:text-white">
            Join as a Practitioner
          </h1>
          <p className="mt-1 text-sm text-[#434750] dark:text-[#94A3B8]">
            Create your clinical workspace and automated practice profile.
          </p>
        </div>

        {message && (
          <Alert className="border-[#00A896]/30 bg-[#edfbf8] text-[#006b5f] dark:bg-[#002654]/30 dark:text-[#0ED2B0]">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00A896]" />
            <AlertDescription className="space-y-2">
              <p className="font-medium">{message}</p>
              {createdUserId && (
                <Link
                  href={`/verify-otp?challengeId=${encodeURIComponent(createdUserId)}&purpose=verify_account`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#00A896] px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#00875A]"
                >
                  Verify your account now <ArrowRight className="h-3.5 w-3.5" />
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
            <Label htmlFor="signup-fullName">Full Name</Label>
            <Input
              id="signup-fullName"
              placeholder="Dr. Ali Raza"
              {...register("fullName")}
            />
            {errors.fullName && (
              <p className="text-xs text-[#BA1A1A]">{errors.fullName.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="signup-email">Professional Email</Label>
            <Input
              id="signup-email"
              type="email"
              placeholder="dr.ali@example.com"
              {...register("email")}
            />
            {errors.email && (
              <p className="text-xs text-[#BA1A1A]">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="signup-phone">Phone Number (Optional)</Label>
            <Input
              id="signup-phone"
              type="tel"
              placeholder="+923001234567"
              {...register("phone")}
            />
            {errors.phone && (
              <p className="text-xs text-[#BA1A1A]">{errors.phone.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="signup-regNum">PMDC / License Number</Label>
            <Input
              id="signup-regNum"
              placeholder="12345-P"
              {...register("registrationNumber")}
            />
            {errors.registrationNumber && (
              <p className="text-xs text-[#BA1A1A]">
                {errors.registrationNumber.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="signup-category">Specialty / Category</Label>
            <Select
              id="signup-category"
              className="h-10 w-full rounded-lg border border-[#c3c6d1] bg-transparent px-3 text-sm text-[#121d27] dark:border-[#1E3046] dark:bg-[#111C2A] dark:text-[#f1f5f9]"
              {...register("category")}
            >
              {practitionerCategories.map((c) => (
                <option
                  key={c.value}
                  value={c.value}
                  className="bg-white text-black dark:bg-[#111C2A] dark:text-white"
                >
                  {c.label}
                </option>
              ))}
            </Select>
            {errors.category && (
              <p className="text-xs text-[#BA1A1A]">{errors.category.message}</p>
            )}
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="signup-qualification">Qualifications & Degrees</Label>
            <Input
              id="signup-qualification"
              placeholder="MBBS, FCPS (Psychiatry), MRCP"
              {...register("qualification")}
            />
            {errors.qualification && (
              <p className="text-xs text-[#BA1A1A]">{errors.qualification.message}</p>
            )}
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="signup-password">Account Password</Label>
            <PasswordField
              id="signup-password"
              type="password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              {...register("password")}
            />
            {errors.password && (
              <p className="text-xs text-[#BA1A1A]">{errors.password.message}</p>
            )}
          </div>
        </div>

        <label className="flex items-start gap-2 text-xs text-[#434750] dark:text-[#CBD5E1]">
          <input
            type="checkbox"
            className="mt-0.5 accent-[#00A896]"
            {...register("acceptedTerms")}
          />
          <span>
            I agree to the professional clinical access terms and PMDC regulatory
            verification process.
          </span>
        </label>
        {errors.acceptedTerms && (
          <p className="text-xs text-[#BA1A1A]">{errors.acceptedTerms.message}</p>
        )}

        <Button
          type="submit"
          disabled={!hydrated || isSubmitting}
          className="shadow-glow-aqua h-11 w-full gap-2 font-bold"
        >
          <Stethoscope className="h-4 w-4" />
          {isSubmitting ? "Submitting Registration..." : "Request Practitioner Access"}
        </Button>

        <div className="flex flex-col gap-2 pt-1 text-center text-xs text-[#737781]">
          <p>
            Are you registering a facility instead?{" "}
            <Link href="/org/signup" className="font-bold text-[#006b5f] hover:underline">
              Hospital / Clinic Signup &rarr;
            </Link>
          </p>
          <p>
            Already have an account?{" "}
            <Link href="/login" className="font-bold text-[#006b5f] hover:underline">
              Sign In
            </Link>
          </p>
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

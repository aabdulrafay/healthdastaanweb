"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Stethoscope } from "lucide-react";
import { z } from "zod";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { BrandEmblem } from "@/components/ui/brand-emblem";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authService } from "./auth-service";
import { getUserFacingErrorMessage } from "@/lib/api-client";

const schema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name"),
  email: z.string().trim().email("Enter a valid professional email"),
  phone: z.string().trim().optional(),
  password: z.string().min(8, "Use at least 8 characters"),
  registrationNumber: z.string().trim().min(2, "Enter your registration number"),
  category: z.string().trim().min(2, "Enter your professional category"),
  qualification: z.string().trim().optional(),
  acceptedTerms: z.boolean().refine((value) => value, "Please accept the terms"),
});

type FormData = z.infer<typeof schema>;

export function SignupForm() {
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { acceptedTerms: false, category: "general_physician" },
  });

  const onSubmit = async (data: FormData) => {
    setMessage(null);
    setError(null);
    try {
      const response = await authService.registerPractitioner({
        ...data,
        nationality_code: "PK",
        registrationCountry: "PK",
        registrationAuthority: "PMDC",
      });
      setMessage(
        `${response.message} Your verification code will be sent by the backend.`
      );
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
            Professional access
          </p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#002654] dark:text-white">
            Join as a practitioner
          </h1>
          <p className="mt-1 text-sm text-[#434750] dark:text-[#94A3B8]">
            Create your verified clinical workspace account.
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
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            ["fullName", "Full name", "text", "Dr. Ali Raza"],
            ["email", "Professional email", "email", "you@clinic.com"],
            ["phone", "Phone (optional)", "tel", "+92..."],
            [
              "registrationNumber",
              "License / registration number",
              "text",
              "PMDC number",
            ],
            ["category", "Professional category", "text", "general_physician"],
            ["qualification", "Qualification (optional)", "text", "MBBS, FCPS"],
          ].map(([name, label, type, placeholder]) => (
            <div className="space-y-1.5" key={name}>
              <Label htmlFor={`signup-${name}`}>{label}</Label>
              <Input
                id={`signup-${name}`}
                type={type}
                placeholder={placeholder}
                {...register(name as keyof FormData)}
              />
              {errors[name as keyof FormData] && (
                <p className="text-xs text-[#BA1A1A]">
                  {String(errors[name as keyof FormData]?.message)}
                </p>
              )}
            </div>
          ))}
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="signup-password">Password</Label>
            <Input
              id="signup-password"
              type="password"
              autoComplete="new-password"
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
          <span>I agree to the professional access terms and verification process.</span>
        </label>
        {errors.acceptedTerms && (
          <p className="text-xs text-[#BA1A1A]">{errors.acceptedTerms.message}</p>
        )}
        <Button type="submit" disabled={isSubmitting} className="h-11 w-full gap-2">
          <Stethoscope className="h-4 w-4" />
          {isSubmitting ? "Submitting..." : "Request practitioner access"}
        </Button>
        <p className="text-center text-xs text-[#737781]">
          Already have access?{" "}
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

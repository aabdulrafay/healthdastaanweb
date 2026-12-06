"use client";

import { useHydrated } from "@/lib/use-hydrated";

import { rememberRegistration } from "@/features/auth/registration-challenge";

import { optionalMobilePhone, strongPassword } from "@/features/auth/field-rules";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowRight, Building2, CheckCircle2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { PasswordField, Select } from "@/components/ui/auth-fields";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authService } from "@/features/auth/auth-service";
import { getUserFacingErrorMessage } from "@/lib/api-client";
import type { FacilityType } from "@/features/auth/auth-contracts";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your facility name").max(255),
  type_code: z.enum(["hospital", "clinic", "laboratory", "other"]),
  official_email: z.string().trim().toLowerCase().max(255).email("Enter a valid official facility email"),
  phone: z.string().trim().transform(value => value.replace(/[\s().-]/g, "")).refine(value => /^(?:\+?[1-9][0-9]{7,14}|03[0-9]{9})$/.test(value), "Enter a valid facility phone number"),
  address: z.string().trim().max(500).optional(),
  registration_number: z.string().trim().max(100).optional(),
  admin_full_name: z.string().trim().min(2, "Enter administrator full name").max(100),
  admin_email: z.string().trim().toLowerCase().max(255).email("Enter administrator email"),
  admin_phone: optionalMobilePhone,
  admin_password: strongPassword,
});

type FormData = z.infer<typeof schema>;

export function OrganizationRegistrationForm() {
  const hydrated = useHydrated();
  const [createdAdminId, setCreatedAdminId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { type_code: "clinic" },
  });

  const onSubmit = async (data: FormData) => {
    setMessage(null);
    setError(null);
    try {
      const response = await authService.registerOrganization({
        name: data.name,
        type_code: data.type_code as FacilityType,
        official_email: data.official_email,
        phone: data.phone,
        address: data.address || undefined,
        registration_number: data.registration_number || undefined,
        admin_full_name: data.admin_full_name,
        admin_email: data.admin_email,
        admin_phone: data.admin_phone || undefined,
        admin_password: data.admin_password,
        nationality_code: "PK",
      });

      rememberRegistration(
        response.challengeId,
        data.admin_email,
        response.retryAfterSeconds ?? 0
      );
      setCreatedAdminId(response.challengeId);
      setMessage("Organization registered successfully. Please verify the OTP code.");
    } catch (requestError) {
      setError(
        getUserFacingErrorMessage(
          requestError,
          "Facility registration could not be completed."
        )
      );
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="shadow-clinical-2 w-full max-w-2xl space-y-5 rounded-3xl border border-[rgba(11,60,120,0.1)] bg-white p-6 sm:p-8 dark:border-[#1E3046] dark:bg-[#111C2A]"
      noValidate
    >
      <div className="text-center">
        <p className="text-xs font-bold tracking-[0.2em] text-[#00A896] uppercase">
          Organization Onboarding
        </p>
        <h1 className="mt-2 text-2xl font-extrabold text-[#002654] dark:text-white">
          Register Your Healthcare Facility
        </h1>
        <p className="mt-1 text-sm text-[#434750] dark:text-[#94A3B8]">
          Hospitals, clinics, laboratories, and clinical networks can connect through one
          trusted workspace.
        </p>
      </div>

      {message && (
        <Alert className="border-[#00A896]/30 bg-[#edfbf8] text-[#006b5f] dark:bg-[#002654]/30 dark:text-[#0ED2B0]">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00A896]" />
          <AlertDescription className="space-y-2">
            <p className="font-medium">{message}</p>
            {createdAdminId && (
              <Link
                href={`/verify-otp?challengeId=${encodeURIComponent(createdAdminId)}&purpose=verify_account`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#00A896] px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#00875A]"
              >
                Verify Administrator Account <ArrowRight className="h-3.5 w-3.5" />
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
          <Label htmlFor="org-name">Facility Legal Name</Label>
          <Input
            id="org-name"
            placeholder="Shifa International Hospital"
            {...register("name")}
          />
          {errors.name && <p className="text-xs text-[#BA1A1A]">{errors.name.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="org-type">Facility Type</Label>
          <Select
            id="org-type"
            className="h-10 w-full rounded-lg border border-[#c3c6d1] bg-transparent px-3 text-sm text-[#121d27] dark:border-[#1E3046] dark:bg-[#111C2A] dark:text-[#f1f5f9]"
            {...register("type_code")}
          >
            <option
              value="hospital"
              className="bg-white text-black dark:bg-[#111C2A] dark:text-white"
            >
              Hospital
            </option>
            <option
              value="clinic"
              className="bg-white text-black dark:bg-[#111C2A] dark:text-white"
            >
              Clinic
            </option>
            <option
              value="laboratory"
              className="bg-white text-black dark:bg-[#111C2A] dark:text-white"
            >
              Diagnostic Laboratory
            </option>
            <option
              value="other"
              className="bg-white text-black dark:bg-[#111C2A] dark:text-white"
            >
              Allied Healthcare Facility
            </option>
          </Select>
          {errors.type_code && (
            <p className="text-xs text-[#BA1A1A]">{errors.type_code.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="org-regNum">Registration / License Number</Label>
          <Input
            id="org-regNum"
            placeholder="IHRA-2023-8841"
            {...register("registration_number")}
          />
          {errors.registration_number && (
            <p className="text-xs text-[#BA1A1A]">{errors.registration_number.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="org-email">Official Facility Email</Label>
          <Input
            id="org-email"
            type="email"
            placeholder="info@facility.pk"
            {...register("official_email")}
          />
          {errors.official_email && (
            <p className="text-xs text-[#BA1A1A]">{errors.official_email.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="org-phone">Facility Official Phone</Label>
          <Input
            id="org-phone"
            type="tel"
            placeholder="+92518463000"
            {...register("phone")}
          />
          {errors.phone && (
            <p className="text-xs text-[#BA1A1A]">{errors.phone.message}</p>
          )}
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="org-address">Physical Address</Label>
          <Input
            id="org-address"
            placeholder="Sector H-8/4, Islamabad"
            {...register("address")}
          />
          {errors.address && (
            <p className="text-xs text-[#BA1A1A]">{errors.address.message}</p>
          )}
        </div>

        <div className="space-y-1.5 border-t border-gray-100 pt-2 sm:col-span-2 dark:border-gray-800">
          <h3 className="text-sm font-bold text-[#002654] dark:text-white">
            Facility Administrator Account
          </h3>
          <p className="text-xs text-[#737781] dark:text-[#94A3B8]">
            This account will be designated as the Facility Owner for staff management and
            EHR credentials.
          </p>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="org-admin-name">Administrator Full Name</Label>
          <Input
            id="org-admin-name"
            placeholder="Dr. Zeeshan Haider"
            {...register("admin_full_name")}
          />
          {errors.admin_full_name && (
            <p className="text-xs text-[#BA1A1A]">{errors.admin_full_name.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="org-admin-email">Administrator Email</Label>
          <Input
            id="org-admin-email"
            type="email"
            placeholder="admin@facility.pk"
            {...register("admin_email")}
          />
          {errors.admin_email && (
            <p className="text-xs text-[#BA1A1A]">{errors.admin_email.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="org-admin-phone">Administrator Phone (Optional)</Label>
          <Input
            id="org-admin-phone"
            type="tel"
            placeholder="+923001234567"
            {...register("admin_phone")}
          />
          {errors.admin_phone && (
            <p className="text-xs text-[#BA1A1A]">{errors.admin_phone.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="org-password">Administrator Password</Label>
          <PasswordField
            id="org-password"
            type="password"
            autoComplete="new-password"
            placeholder="Min 8 chars, uppercase, digit, symbol"
            {...register("admin_password")}
          />
          {errors.admin_password && (
            <p className="text-xs text-[#BA1A1A]">{errors.admin_password.message}</p>
          )}
        </div>
      </div>

      <Button
        type="submit"
        disabled={!hydrated || isSubmitting}
        className="shadow-glow-aqua h-11 w-full gap-2 font-bold"
      >
        <Building2 className="h-4 w-4" />
        {isSubmitting
          ? "Submitting Facility Registration..."
          : "Submit Facility Registration"}
      </Button>

      <div className="flex flex-col gap-2 pt-1 text-center text-xs text-[#737781]">
        <p>
          Registering as an individual practitioner?{" "}
          <Link
            href="/doctor/signup"
            className="font-bold text-[#006b5f] hover:underline"
          >
            Doctor Registration &rarr;
          </Link>
        </p>
        <p>
          Already registered?{" "}
          <Link href="/login" className="font-bold text-[#006b5f] hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </form>
  );
}

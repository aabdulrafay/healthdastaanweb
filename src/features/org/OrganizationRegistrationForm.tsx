"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Building2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authService } from "@/features/auth/auth-service";
import { getUserFacingErrorMessage } from "@/lib/api-client";

const schema = z.object({
  name: z.string().trim().min(2),
  type_code: z.enum(["hospital", "clinic", "laboratory", "other"]),
  official_email: z.string().email(),
  phone: z.string().min(7),
  address: z.string().max(500).optional(),
  registration_number: z.string().max(100).optional(),
  admin_full_name: z.string().min(2),
  admin_email: z.string().email(),
  admin_phone: z.string().optional(),
  admin_password: z
    .string()
    .min(8, "Use at least 8 characters")
    .max(128, "Use no more than 128 characters")
    .regex(/[A-Z]/, "Include at least one uppercase letter")
    .regex(/[a-z]/, "Include at least one lowercase letter")
    .regex(/[0-9]/, "Include at least one number")
    .regex(/[^A-Za-z0-9]/, "Include at least one special character"),
});

type FormData = z.infer<typeof schema>;

export function OrganizationRegistrationForm() {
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
        ...data,
        nationality_code: "PK",
      });
      setMessage(
        `${response.message} Your facility is currently ${response.organization.status}.`
      );
    } catch (requestError) {
      setError(
        getUserFacingErrorMessage(requestError, "Registration could not be completed.")
      );
    }
  };
  const fields: Array<[keyof FormData, string, string]> = [
    ["name", "Facility name", "Shifa Clinic"],
    ["official_email", "Official email", "info@clinic.com"],
    ["phone", "Facility phone", "+92..."],
    ["registration_number", "Registration / license number", "Optional"],
    ["admin_full_name", "Administrator name", "Full name"],
    ["admin_email", "Administrator email", "admin@clinic.com"],
    ["admin_phone", "Administrator phone", "+92..."],
  ];
  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="shadow-clinical-2 w-full max-w-2xl space-y-5 rounded-3xl border border-[rgba(11,60,120,0.1)] bg-white p-6 sm:p-8 dark:border-[#1E3046] dark:bg-[#111C2A]"
      noValidate
    >
      <div className="text-center">
        <p className="text-xs font-bold tracking-[0.2em] text-[#00A896] uppercase">
          Organization onboarding
        </p>
        <h1 className="mt-2 text-2xl font-extrabold text-[#002654] dark:text-white">
          Register your facility
        </h1>
        <p className="mt-1 text-sm text-[#434750] dark:text-[#94A3B8]">
          Hospitals, clinics, laboratories, and care teams can connect through one trusted
          workspace.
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
        {fields.map(([name, label, placeholder]) => (
          <div className="space-y-1.5" key={name}>
            <Label htmlFor={`org-${name}`}>{label}</Label>
            <Input id={`org-${name}`} placeholder={placeholder} {...register(name)} />
            {errors[name] && (
              <p className="text-xs text-[#BA1A1A]">{String(errors[name]?.message)}</p>
            )}
          </div>
        ))}
        <div className="space-y-1.5">
          <Label htmlFor="org-type">Facility type</Label>
          <select
            id="org-type"
            className="h-10 w-full rounded-lg border border-[#c3c6d1] bg-transparent px-3 text-sm dark:border-[#1E3046]"
            {...register("type_code")}
          >
            <option value="hospital">Hospital</option>
            <option value="clinic">Clinic</option>
            <option value="laboratory">Laboratory</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="org-password">Administrator password</Label>
          <Input
            id="org-password"
            type="password"
            autoComplete="new-password"
            {...register("admin_password")}
          />
          {errors.admin_password && (
            <p className="text-xs text-[#BA1A1A]">{errors.admin_password.message}</p>
          )}
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="org-address">Address</Label>
          <Input
            id="org-address"
            placeholder="Street address and city"
            {...register("address")}
          />
        </div>
      </div>
      <Button type="submit" disabled={isSubmitting} className="h-11 w-full gap-2">
        <Building2 className="h-4 w-4" />
        {isSubmitting ? "Submitting..." : "Submit facility registration"}
      </Button>
    </form>
  );
}

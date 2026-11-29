"use client";

import { useEffect, useState } from "react";
import { Stethoscope, Lock, ShieldCheck, Building2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { doctorService } from "@/features/doctor/doctor-service";
import type { AuthUserDto } from "@/features/auth/auth-contracts";
import { authService } from "@/features/auth/auth-service";

export default function DoctorSettingsPage() {
  const [profile, setProfile] = useState<AuthUserDto | null>(
    () => authService.getStoredUser() ?? null
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const me = await doctorService.getProfile();
        setProfile(me);
      } catch {
        // Fallback to currently loaded session profile if available
      } finally {
        setLoading(false);
      }
    };
    void loadProfile();
  }, []);

  const prac = profile?.practitioner;
  const verificationStatus =
    prac?.verificationStatus || (prac?.verified ? "approved" : "pending");
  const primaryOrg = profile?.organizations?.[0];

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#002654] dark:text-white">
              Practitioner Profile &amp; Verification Status
            </h1>
            <Badge
              variant={
                verificationStatus === "approved" && prac?.verified
                  ? "cleared"
                  : verificationStatus === "rejected"
                    ? "destructive"
                    : "warning"
              }
            >
              {verificationStatus === "approved" && prac?.verified
                ? "Verified Practitioner"
                : verificationStatus === "rejected"
                  ? "Verification Rejected"
                  : "Verification Pending"}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-[#434750] dark:text-[#94A3B8]">
            Authenticated practitioner identity and licensing metadata retrieved from
            `/v1/auth/me`.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Stethoscope className="h-5 w-5 text-[#00A896]" />
              <CardTitle className="text-base font-bold text-[#002654] dark:text-white">
                Professional Identity &amp; Licensing
              </CardTitle>
            </div>
            <CardDescription className="text-xs">
              Managed via administrator credential verification workflows.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="doc-name">Full Legal Name</Label>
              <Input
                id="doc-name"
                value={
                  loading ? "Loading..." : profile?.fullName || profile?.email || "—"
                }
                readOnly
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="doc-pmdc">License Registration</Label>
                <Input
                  id="doc-pmdc"
                  value={prac?.registrationNumber || "—"}
                  readOnly
                  className="font-mono text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="doc-specialty">Category</Label>
                <Input id="doc-specialty" value={prac?.category || "—"} readOnly />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="doc-email">Registered Email</Label>
                <Input id="doc-email" value={profile?.email || "—"} readOnly />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="doc-phone">Registered Phone</Label>
                <Input id="doc-phone" value={profile?.phone || "—"} readOnly />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-[#00875A]" />
              <CardTitle className="text-base font-bold text-[#002654] dark:text-white">
                Practice Affiliation &amp; Security
              </CardTitle>
            </div>
            <CardDescription className="text-xs">
              Verified clinic/hospital organization links and active roles.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <div className="rounded-xl border border-[rgba(11,60,120,0.08)] bg-[#f7f9ff] p-3 dark:border-[#1E3046] dark:bg-[#162232]">
              <p className="font-bold text-[#002654] dark:text-white">
                Primary Practice / Facility
              </p>
              <p className="mt-1 text-[#434750] dark:text-[#94A3B8]">
                {primaryOrg
                  ? `${primaryOrg.name} (${primaryOrg.status})`
                  : "No affiliated practice"}
              </p>
            </div>

            <div className="rounded-xl border border-[rgba(0,135,90,0.2)] bg-[rgba(0,135,90,0.04)] p-3 text-[#002e1c] dark:border-[#10B981]/30 dark:bg-[#10B981]/5 dark:text-[#d1fae5]">
              <div className="flex items-center gap-2 font-bold">
                <ShieldCheck className="h-4 w-4 text-[#00875A]" />
                <span>Granted Roles</span>
              </div>
              <p className="mt-1 font-mono text-[11px]">
                {profile?.roles?.length ? profile.roles.join(", ") : "None"}
              </p>
            </div>

            <div className="flex items-center gap-2 text-[#737781] dark:text-[#94A3B8]">
              <Lock className="h-3.5 w-3.5 shrink-0" />
              <span>
                Profile updates and credential modifications are audited and require
                administrator verification.
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { Building2, MapPin, Save, CheckCircle2, Lock, GitFork } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";

export default function OrganizationSettingsPage() {
  const [isSaved, setIsSaved] = useState(false);
  const [facilityType, setFacilityType] = useState("hospital");
  const [mtlsEnforced, setMtlsEnforced] = useState(true);
  const [twoFactorEnforced, setTwoFactorEnforced] = useState(true);

  const handleSave = () => {
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#002654] dark:text-white">
              Healthcare Facility Profile & Network Settings
            </h1>
            <Badge variant="cleared">PHC Verified: #HSP-LHR-004</Badge>
          </div>
          <p className="mt-1 text-sm text-[#434750] dark:text-[#94A3B8]">
            Configure institutional identity, official communication coordinates, clinical
            record exchange policies, and staff security rules.
          </p>
        </div>

        <Button onClick={handleSave} className="gap-2 font-bold shadow-xs">
          <Save className="h-4 w-4" />
          <span>Save Configuration</span>
        </Button>
      </div>

      {isSaved && (
        <div className="flex items-center gap-2 rounded-xl border border-[#00A896]/30 bg-[#edfbf8] p-3 text-xs font-semibold text-[#006b5f] dark:bg-[#002654]/30 dark:text-[#0ED2B0]">
          <CheckCircle2 className="h-4 w-4 text-[#00A896]" />
          <span>
            Facility parameters and clinical record exchange policies saved successfully.
          </span>
        </div>
      )}

      {/* 2-Column Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Section 1: Facility Legal Identity */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-[#00A896]" />
                <CardTitle className="text-base font-bold text-[#002654] dark:text-white">
                  Institutional Master Record
                </CardTitle>
              </div>
              <Badge variant="cleared">Accredited</Badge>
            </div>
            <CardDescription className="text-xs">
              Legal credentials registered with the provincial healthcare commission.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="fac-name">Facility Legal Name</Label>
              <Input
                id="fac-name"
                defaultValue="Lahore Central Teaching Hospital & Research Institute"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="fac-type">Facility Category</Label>
                <select
                  id="fac-type"
                  value={facilityType}
                  onChange={(e) => setFacilityType(e.target.value)}
                  className="w-full rounded-xl border border-[rgba(11,60,120,0.15)] bg-white px-3 py-2 text-xs font-semibold text-[#121d27] dark:border-[#1E3046] dark:bg-[#111C2A] dark:text-[#f1f5f9]"
                >
                  <option value="hospital">Tertiary Care Hospital</option>
                  <option value="clinic">Multi-Specialty Clinic</option>
                  <option value="laboratory">Diagnostic Pathology Lab</option>
                  <option value="other">Specialized Institute</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="fac-phc">PHC Registration ID</Label>
                <Input
                  id="fac-phc"
                  defaultValue="PHC-LHR-2024-8841"
                  readOnly
                  className="font-mono text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="fac-ntn">National Tax Number (NTN)</Label>
                <Input
                  id="fac-ntn"
                  defaultValue="8492019-3"
                  className="font-mono text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="fac-beds">Bed / Station Capacity</Label>
                <Input id="fac-beds" defaultValue="450 Inpatient Beds" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Section 2: Official Contact & Coordinates */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-[#00875A]" />
              <CardTitle className="text-base font-bold text-[#002654] dark:text-white">
                Official Coordinates & Dispatch
              </CardTitle>
            </div>
            <CardDescription className="text-xs">
              Communication channels for patient notifications and emergency escalation.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="fac-email">Institutional Admin Email</Label>
              <Input
                id="fac-email"
                type="email"
                defaultValue="admin@lahorecentral.healthdastaan.com"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="fac-phone">24/7 Emergency Dispatch Hotline</Label>
              <Input id="fac-phone" defaultValue="+92 42 35889000" />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="fac-address">Physical Campus Address</Label>
              <Input
                id="fac-address"
                defaultValue="42 Jail Road, Gulberg V, Lahore, Punjab 54000, Pakistan"
              />
            </div>
          </CardContent>
        </Card>

        {/* Section 3: Health Data Exchange Policies */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <GitFork className="h-5 w-5 text-[#00A896]" />
              <CardTitle className="text-base font-bold text-[#002654] dark:text-white">
                Health Data Exchange Policies
              </CardTitle>
            </div>
            <CardDescription className="text-xs">
              Rules governing cross-facility health record exchanges and laboratory links.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="fhir-base">Clinical Exchange Network Address</Label>
              <Input
                id="fhir-base"
                defaultValue="https://network.healthdastaan.com/exchange"
                className="font-mono text-xs"
              />
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[rgba(11,60,120,0.08)] bg-[#f7f9ff] p-3 text-xs dark:border-[#1E3046] dark:bg-[#162232]">
              <div>
                <p className="font-bold text-[#002654] dark:text-white">
                  Encrypted Digital Certificate Ingress
                </p>
                <p className="text-[11px] text-[#737781] dark:text-[#94A3B8]">
                  Require verified security certificate for external laboratory exchanges
                </p>
              </div>
              <input
                type="checkbox"
                checked={mtlsEnforced}
                onChange={(e) => setMtlsEnforced(e.target.checked)}
                className="h-4 w-4 rounded border-[#00A896] text-[#00A896]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="token-ttl">Session Inactivity Timeout (Minutes)</Label>
              <Input id="token-ttl" defaultValue="60" className="font-mono text-xs" />
            </div>
          </CardContent>
        </Card>

        {/* Section 4: Staff Governance & Security */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-[#002654] dark:text-[#abc7fe]" />
              <CardTitle className="text-base font-bold text-[#002654] dark:text-white">
                Institutional Security Policies
              </CardTitle>
            </div>
            <CardDescription className="text-xs">
              Enforce multi-factor authentication and zero-trust controls across
              clinicians.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between rounded-xl border border-[rgba(11,60,120,0.08)] bg-[#f7f9ff] p-3 text-xs dark:border-[#1E3046] dark:bg-[#162232]">
              <div>
                <p className="font-bold text-[#002654] dark:text-white">
                  Mandatory 2FA for All Staff
                </p>
                <p className="text-[11px] text-[#737781] dark:text-[#94A3B8]">
                  Enforce TOTP authenticator verification upon login for all 42 clinicians
                </p>
              </div>
              <input
                type="checkbox"
                checked={twoFactorEnforced}
                onChange={(e) => setTwoFactorEnforced(e.target.checked)}
                className="h-4 w-4 rounded border-[#00A896] text-[#00A896]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="emergency-override">
                Break-Glass Emergency Protocol Authorization
              </Label>
              <select
                id="emergency-override"
                className="w-full rounded-xl border border-[rgba(11,60,120,0.15)] bg-white px-3 py-2 text-xs font-semibold text-[#121d27] dark:border-[#1E3046] dark:bg-[#111C2A] dark:text-[#f1f5f9]"
              >
                <option>Require 2 Senior Clinicians to sign off</option>
                <option>
                  Department Head instant override with automated PHC audit flag
                </option>
                <option>Restricted to Emergency Department Attending only</option>
              </select>
            </div>

            <div className="rounded-xl border border-dashed border-[#b8c8dd] p-3 text-xs text-[#737781] dark:border-[#1E3046] dark:text-[#94A3B8]">
              <span className="font-semibold text-[#002654] dark:text-white">
                Super-Admin Identity:
              </span>{" "}
              Facility primary administrator account is tied to{" "}
              <code className="text-[#00A896]">
                admin@lahorecentral.healthdastaan.com
              </code>
              .
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

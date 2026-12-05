"use client";

import { useEffect, useState } from "react";
import {
  Stethoscope,
  Lock,
  ShieldCheck,
  Building2,
  Save,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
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
import { doctorService, PractitionerDetails } from "@/features/doctor/doctor-service";
import type { AuthUserDto } from "@/features/auth/auth-contracts";
import { authService } from "@/features/auth/auth-service";
import { getUserFacingErrorMessage } from "@/lib/api-client";

export default function DoctorSettingsPage() {
  const [profile, setProfile] = useState<AuthUserDto | null>(
    () => authService.getStoredUser() ?? null
  );
  const [pracDetails, setPracDetails] = useState<PractitionerDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [bio, setBio] = useState("");
  const [qualification, setQualification] = useState("");
  const [languages, setLanguages] = useState("English, Urdu");
  const [serviceMode, setServiceMode] = useState<"online" | "in_person" | "both">("both");
  const [feeAmount, setFeeAmount] = useState("");
  const [feeCurrency, setFeeCurrency] = useState("PKR");

  useEffect(() => {
    const loadProfile = async () => {
      setLoading(true);
      setError(null);
      try {
        const [me, pracMe] = await Promise.all([
          doctorService.getProfile(),
          doctorService.getPractitionerProfile(),
        ]);
        setProfile(me);
        setPracDetails(pracMe);
        setBio(pracMe.bio || "");
        setQualification(pracMe.qualification || "");
        setLanguages(
          Array.isArray(pracMe.languages) && pracMe.languages.length > 0
            ? pracMe.languages.join(", ")
            : ""
        );
        if (
          pracMe.serviceMode === "online" ||
          pracMe.serviceMode === "in_person" ||
          pracMe.serviceMode === "both"
        ) {
          setServiceMode(pracMe.serviceMode);
        }
        setFeeAmount(
          typeof pracMe.feeAmount === "number" ? String(pracMe.feeAmount) : ""
        );
        setFeeCurrency(pracMe.feeCurrency || "PKR");
      } catch (err) {
        setError(getUserFacingErrorMessage(err, "Unable to load practitioner profile."));
      } finally {
        setLoading(false);
      }
    };
    void loadProfile();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const parsedFee = feeAmount.trim() ? Number(feeAmount) : undefined;
      if (parsedFee !== undefined && (Number.isNaN(parsedFee) || parsedFee < 0)) {
        setError("Consultation fee must be a valid non-negative number.");
        setSaving(false);
        return;
      }

      const updated = await doctorService.updatePractitionerProfile({
        bio: bio.trim() || undefined,
        qualification: qualification.trim() || undefined,
        languages: languages
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        serviceMode,
        feeAmount: parsedFee,
        feeCurrency: feeCurrency.trim() || "PKR",
      });
      setPracDetails(updated);
      setSuccess("Practitioner profile updated successfully.");
    } catch (err) {
      setError(getUserFacingErrorMessage(err, "Failed to update practitioner profile."));
    } finally {
      setSaving(false);
    }
  };

  const prac = profile?.practitioner;
  const verificationStatus =
    pracDetails?.verificationStatus || prac?.verificationStatus || "pending";
  const isApproved = verificationStatus === "approved";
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
                isApproved
                  ? "cleared"
                  : verificationStatus === "rejected"
                    ? "destructive"
                    : "warning"
              }
            >
              {isApproved
                ? "Verified Practitioner"
                : verificationStatus === "rejected"
                  ? "Verification Rejected"
                  : "Verification Pending"}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-[#434750] dark:text-[#94A3B8]">
            Manage editable directory details via{" "}
            <code className="font-mono text-xs">/v1/practitioners/me</code>.
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Stethoscope className="h-5 w-5 text-[#00A896]" />
              <CardTitle className="text-base font-bold text-[#002654] dark:text-white">
                Verification-Locked Identity &amp; Licensing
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
                  value={
                    pracDetails?.registrationNumber || prac?.registrationNumber || "—"
                  }
                  readOnly
                  className="font-mono text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="doc-specialty">Category</Label>
                <Input
                  id="doc-specialty"
                  value={pracDetails?.category || prac?.category || "—"}
                  readOnly
                />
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

            <div className="flex items-start gap-2 rounded-lg border border-[rgba(11,60,120,0.1)] bg-[var(--surface-container-low)] p-3 text-xs text-[#434750]">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#002654]" />
              <span>
                License numbers, legal name, and category are verification-locked after
                PMDC approval.
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[#00A896]" />
              <CardTitle className="text-base font-bold text-[#002654] dark:text-white">
                Editable Practice &amp; Directory Settings
              </CardTitle>
            </div>
            <CardDescription className="text-xs">
              Published to the verified public practitioner directory when bio or
              qualification is filled.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="doc-qualification">Qualification</Label>
                <Input
                  id="doc-qualification"
                  value={qualification}
                  onChange={(e) => setQualification(e.target.value)}
                  placeholder="e.g. MBBS, FCPS (Medicine)"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="doc-bio">Clinical Bio</Label>
                <Input
                  id="doc-bio"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Short clinical background for patients"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="doc-languages">Languages (comma-separated)</Label>
                  <Input
                    id="doc-languages"
                    value={languages}
                    onChange={(e) => setLanguages(e.target.value)}
                    placeholder="English, Urdu"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="doc-mode">Service Mode</Label>
                  <select
                    id="doc-mode"
                    value={serviceMode}
                    onChange={(e) =>
                      setServiceMode(e.target.value as "online" | "in_person" | "both")
                    }
                    className="h-10 w-full rounded-lg border border-[rgba(11,60,120,0.2)] bg-[var(--surface-container-low)] px-3 text-sm"
                  >
                    <option value="both">Both (Online &amp; In-person)</option>
                    <option value="online">Online Only</option>
                    <option value="in_person">In-Person Only</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="doc-fee">Consultation Fee</Label>
                  <Input
                    id="doc-fee"
                    type="number"
                    min="0"
                    value={feeAmount}
                    onChange={(e) => setFeeAmount(e.target.value)}
                    placeholder="2500"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="doc-currency">Currency</Label>
                  <Input
                    id="doc-currency"
                    value={feeCurrency}
                    onChange={(e) => setFeeCurrency(e.target.value)}
                    placeholder="PKR"
                  />
                </div>
              </div>

              <Button type="submit" disabled={saving || loading} className="gap-1.5">
                <Save className="h-4 w-4" />
                {saving ? "Saving..." : "Save Profile"}
              </Button>
            </form>

            {primaryOrg && (
              <div className="mt-4 flex items-center gap-2 rounded-lg border border-[rgba(11,60,120,0.08)] p-3 text-xs">
                <Building2 className="h-4 w-4 text-[#006b5f]" />
                <span>
                  Primary Affiliation: <strong>{primaryOrg.name}</strong> (
                  {primaryOrg.status})
                </span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

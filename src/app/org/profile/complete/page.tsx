"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Save } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/auth-fields";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ErrorState, LoadingSkeleton, PageHeader } from "@/components/ui/states";
import { useAlert } from "@/components/ui/alert-system";
import { ContactVerificationCard } from "@/components/profile/ContactVerificationCard";
import { LockedChangeRequestsCard } from "@/components/profile/LockedChangeRequestsCard";
import type { AuthUserDto } from "@/features/auth/auth-contracts";
import { doctorService } from "@/features/doctor/doctor-service";
import { orgService } from "@/features/org/org-service";
import { getErrorReferenceLabel, getUserFacingErrorMessage } from "@/lib/api-client";

export default function OrgProfileCompletePage() {
  const t = useTranslations("refinement");
  const tc = useTranslations("common");
  const locale = useLocale();
  const router = useRouter();
  const alert = useAlert();

  const [user, setUser] = useState<AuthUserDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorRef, setErrorRef] = useState<string | null>(null);

  const [orgName, setOrgName] = useState("");
  const [orgType, setOrgType] = useState("clinic");
  const [orgEmail, setOrgEmail] = useState("");
  const [orgPhone, setOrgPhone] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    setErrorRef(null);
    try {
      const [me, org] = await Promise.all([
        doctorService.getProfile(),
        orgService.getMyOrganization().catch(() => null),
      ]);
      setUser(me);
      if (org) {
        setOrgName(org.name ?? "");
        setOrgType(org.typeCode ?? "clinic");
        setOrgEmail(org.contactEmail ?? "");
        setOrgPhone(org.contactPhone ?? "");
      }
    } catch (err) {
      setError(getUserFacingErrorMessage(err));
      setErrorRef(getErrorReferenceLabel(err, locale));
    } finally {
      setLoading(false);
    }
  }, [locale]);

  useEffect(() => {
    const id = setTimeout(() => {
      void loadData();
    }, 0);
    return () => clearTimeout(id);
  }, [loadData]);

  const profileStatus = user?.profilesByRole?.org_staff ??
    user?.profile ?? { status: "complete", missingFields: [] };
  const missingFields = profileStatus.missingFields ?? [];
  const hasOrgFields = missingFields.some((code) =>
    [
      "organization_name",
      "organization_type",
      "organization_email",
      "organization_phone",
    ].includes(code)
  );

  const handleSaveOrg = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await orgService.updateMyOrganization({
        ...(missingFields.includes("organization_name") && orgName.trim()
          ? { name: orgName.trim() }
          : {}),
        ...(missingFields.includes("organization_type") && orgType.trim()
          ? { typeCode: orgType.trim() }
          : {}),
        ...(missingFields.includes("organization_email") && orgEmail.trim()
          ? { contactEmail: orgEmail.trim() }
          : {}),
        ...(missingFields.includes("organization_phone") && orgPhone.trim()
          ? { contactPhone: orgPhone.trim() }
          : {}),
      });
      alert.success(t("completeProfileTitle"), tc("profileSaved"));
      await loadData();
    } catch (err) {
      alert.error(t("completeProfileTitle"), getUserFacingErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("completeProfileTitle")}
        description={t("completeProfileSubtitle")}
        action={
          profileStatus.status === "complete" ? (
            <Button type="button" onClick={() => router.push("/org")}>
              {t("continueLater")}
            </Button>
          ) : (
            <Link
              href="/org/settings"
              className="rounded-hd-field border-hd-border bg-hd-surface text-hd-small hover:bg-hd-surface-muted min-h-hd-target inline-flex items-center border px-3 font-medium"
            >
              {t("continueLater")}
            </Link>
          )
        }
      />

      {loading && <LoadingSkeleton />}
      {error && (
        <ErrorState retry={() => void loadData()}>
          <div className="space-y-1">
            <p>{error}</p>
            {errorRef && <p className="text-xs opacity-90">{errorRef}</p>}
          </div>
        </ErrorState>
      )}

      {!loading && user && (
        <div className="space-y-6">
          {profileStatus.status === "pending_review" && missingFields.length === 0 ? (
            <Card data-testid="org-waiting-approval">
              <CardHeader>
                <CardTitle className="text-hd-body font-bold">
                  {t("pendingReviewBanner")}
                </CardTitle>
                <CardDescription className="text-hd-caption">
                  {t("completeProfileSubtitle")}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push("/org")}
                >
                  {t("continueLater")}
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="text-hd-body font-bold">
                  {t("missingItemsTitle")}
                </CardTitle>
                <CardDescription className="text-hd-caption">
                  {t("completeProfileSubtitle")}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {missingFields.length === 0 ? (
                  <div className="text-hd-secondary flex items-center gap-2 text-sm font-medium">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>{t("verified")}</span>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {missingFields.map((code) => (
                      <Badge key={code} variant="outline">
                        {t.has(`missingFieldLabels.${code}` as never)
                          ? t(`missingFieldLabels.${code}` as never)
                          : code}
                      </Badge>
                    ))}
                  </div>
                )}

                {hasOrgFields && (
                  <form
                    onSubmit={(e) => void handleSaveOrg(e)}
                    className="space-y-4 pt-2"
                  >
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {missingFields.includes("organization_name") && (
                        <div className="space-y-1.5">
                          <Label htmlFor="org-complete-name">
                            {t("missingFieldLabels.organization_name")}
                          </Label>
                          <Input
                            id="org-complete-name"
                            value={orgName}
                            onChange={(e) => setOrgName(e.target.value)}
                            placeholder="Al-Shifa Mental Health Clinic"
                            required
                          />
                        </div>
                      )}
                      {missingFields.includes("organization_type") && (
                        <div className="space-y-1.5">
                          <Label htmlFor="org-complete-type">
                            {t("missingFieldLabels.organization_type")}
                          </Label>
                          <Select
                            id="org-complete-type"
                            value={orgType}
                            onChange={(e) => setOrgType(e.target.value)}
                            className="rounded-hd-field border-hd-border text-hd-small bg-hd-surface-muted min-h-hd-target w-full border px-3"
                          >
                            <option value="clinic">Clinic</option>
                            <option value="hospital">Hospital</option>
                            <option value="lab">Lab / Diagnostics</option>
                            <option value="pharmacy">Pharmacy</option>
                          </Select>
                        </div>
                      )}
                      {missingFields.includes("organization_email") && (
                        <div className="space-y-1.5">
                          <Label htmlFor="org-complete-email">
                            {t("missingFieldLabels.organization_email")}
                          </Label>
                          <Input
                            id="org-complete-email"
                            type="email"
                            value={orgEmail}
                            onChange={(e) => setOrgEmail(e.target.value)}
                            placeholder="contact@clinic.org"
                            required
                          />
                        </div>
                      )}
                      {missingFields.includes("organization_phone") && (
                        <div className="space-y-1.5">
                          <Label htmlFor="org-complete-phone">
                            {t("missingFieldLabels.organization_phone")}
                          </Label>
                          <Input
                            id="org-complete-phone"
                            type="tel"
                            value={orgPhone}
                            onChange={(e) => setOrgPhone(e.target.value)}
                            placeholder="+923001234567"
                            required
                          />
                        </div>
                      )}
                    </div>
                    <Button type="submit" disabled={saving} className="gap-1.5">
                      <Save className="h-4 w-4" />
                      {tc(saving ? "profileSaving" : "profileSave")}
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          )}

          <ContactVerificationCard user={user} onUpdated={loadData} />

          <LockedChangeRequestsCard role="org_staff" />
        </div>
      )}
    </div>
  );
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { Building2, Lock, Save, ShieldCheck, Stethoscope } from "lucide-react";
import { useAlert } from "@/components/ui/alert-system";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/auth-fields";
import { ErrorState, LoadingSkeleton, PageHeader } from "@/components/ui/states";
import { StatusChip } from "@/components/ui/status-chip";
import { ContactVerificationCard } from "@/components/profile/ContactVerificationCard";
import { CnicRevealSection } from "@/components/profile/CnicRevealSection";
import {
  LockedChangeRequestsCard,
  type LockedChangeRequestsCardHandle,
} from "@/components/profile/LockedChangeRequestsCard";
import {
  doctorService,
  type DoctorClinicItem,
  PractitionerDetails,
} from "@/features/doctor/doctor-service";
import { orgService } from "@/features/org/org-service";
import type { Organization } from "@/features/org/org-contracts";
import type { AuthUserDto } from "@/features/auth/auth-contracts";
import { authService } from "@/features/auth/auth-service";
import { pkrFeeAmount } from "@/features/auth/field-rules";
import { getErrorReferenceLabel, getUserFacingErrorMessage } from "@/lib/api-client";
import { formatCurrencyPkr, formatPakistanPhone } from "@/lib/display-formats";

export default function DoctorSettingsPage() {
  const { success: announceSuccess, error: announceError } = useAlert();
  const locale = useLocale();
  const t = useTranslations("clinical");
  const tr = useTranslations("refinement");
  const statusCat = useTranslations("statusCatalogue");
  const [revision, setRevision] = useState(0);
  const changeRequestsRef = useRef<LockedChangeRequestsCardHandle | null>(null);
  const [profile, setProfile] = useState<AuthUserDto | null>(
    () => authService.getStoredUser() ?? null
  );
  const [pracDetails, setPracDetails] = useState<PractitionerDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorRef, setErrorRef] = useState<string | null>(null);

  const [bio, setBio] = useState("");
  const [qualification, setQualification] = useState("");
  const [practiceAddress, setPracticeAddress] = useState("");
  const [languages, setLanguages] = useState("English, Urdu");
  const [serviceMode, setServiceMode] = useState<"online" | "in_person" | "both">("both");
  const [feeAmount, setFeeAmount] = useState("");
  const [feeNightAmount, setFeeNightAmount] = useState("");
  const [feeCurrency, setFeeCurrency] = useState("PKR");
  const [clinics, setClinics] = useState<DoctorClinicItem[]>([]);
  const [clinicName, setClinicName] = useState("");
  const [clinicCity, setClinicCity] = useState("");
  const [clinicAddress, setClinicAddress] = useState("");
  const [clinicPhone, setClinicPhone] = useState("");
  const [creatingClinic, setCreatingClinic] = useState(false);
  const [affiliations, setAffiliations] = useState<
    Array<{
      id: string;
      organizationId: string;
      organizationName: string;
      organizationType: string;
      organizationCity: string | null;
      isIndividual: boolean;
      specialtyCode: string;
      affiliationStatus: string;
      isActive: boolean;
      departmentName: string | null;
      requestedAt: string | null;
    }>
  >([]);
  const [directoryOrgs, setDirectoryOrgs] = useState<Organization[]>([]);
  const [targetOrgId, setTargetOrgId] = useState("");
  const [affSubmitting, setAffSubmitting] = useState(false);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    setErrorRef(null);
    try {
      const [me, pracMe, myClinics, myAffs, dirOrgs] = await Promise.all([
        doctorService.getProfile(),
        doctorService.getPractitionerProfile(),
        doctorService.getMyClinics().catch(() => []),
        orgService.listMyAffiliations().catch(() => ({ data: [] })),
        orgService
          .listDirectoryOrganizations("", 1, 50)
          .catch(() => ({ data: [] as Organization[] })),
      ]);
      setClinics(Array.isArray(myClinics) ? myClinics : []);
      setAffiliations(Array.isArray(myAffs?.data) ? myAffs.data : []);
      setDirectoryOrgs(Array.isArray(dirOrgs?.data) ? dirOrgs.data : []);
      setTargetOrgId(
        (prev) => prev || (Array.isArray(dirOrgs?.data) ? dirOrgs.data[0]?.id : "") || ""
      );
      const primaryRole =
        pracMe.roles?.find((r) => r.isActive !== false) ?? pracMe.roles?.[0];
      const rawFee = pracMe.feeAmount ?? primaryRole?.feeAmount;
      const rawNightFee = pracMe.feeNightAmount ?? primaryRole?.feeNightAmount;
      const parsedDayFee =
        rawFee !== null && rawFee !== undefined && rawFee !== "" ? Number(rawFee) : null;
      const parsedNightFee =
        rawNightFee !== null && rawNightFee !== undefined && rawNightFee !== ""
          ? Number(rawNightFee)
          : null;
      const resolvedMode = pracMe.serviceMode ?? primaryRole?.serviceMode;
      const resolvedCurrency = pracMe.feeCurrency || primaryRole?.feeCurrency || "PKR";

      setProfile(me);
      setPracDetails({
        ...pracMe,
        feeAmount:
          parsedDayFee !== null && !Number.isNaN(parsedDayFee) ? parsedDayFee : null,
        feeNightAmount:
          parsedNightFee !== null && !Number.isNaN(parsedNightFee)
            ? parsedNightFee
            : null,
        serviceMode: resolvedMode,
        feeCurrency: resolvedCurrency,
      });
      setBio(pracMe.bio || "");
      setQualification(pracMe.qualification || "");
      setPracticeAddress(
        pracMe.practiceAddress || primaryRole?.organization?.address || ""
      );
      setLanguages(
        Array.isArray(pracMe.languages) && pracMe.languages.length > 0
          ? pracMe.languages.join(", ")
          : ""
      );
      if (
        resolvedMode === "online" ||
        resolvedMode === "in_person" ||
        resolvedMode === "both"
      ) {
        setServiceMode(resolvedMode);
      }
      setFeeAmount(
        parsedDayFee !== null && !Number.isNaN(parsedDayFee) ? String(parsedDayFee) : ""
      );
      setFeeNightAmount(
        parsedNightFee !== null && !Number.isNaN(parsedNightFee)
          ? String(parsedNightFee)
          : ""
      );
      setFeeCurrency(resolvedCurrency);
    } catch (err) {
      setError(getUserFacingErrorMessage(err));
      setErrorRef(getErrorReferenceLabel(err, locale));
    } finally {
      setLoading(false);
    }
  }, [locale]);

  useEffect(() => {
    const id = setTimeout(() => {
      void loadProfile();
    }, 0);
    return () => clearTimeout(id);
  }, [loadProfile, revision]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setErrorRef(null);
    try {
      const parsedFee = feeAmount.trim() ? Number(feeAmount.trim()) : undefined;
      const parsedNightFee = feeNightAmount.trim()
        ? Number(feeNightAmount.trim())
        : undefined;

      if (
        (parsedFee !== undefined && !pkrFeeAmount.safeParse(parsedFee).success) ||
        (parsedNightFee !== undefined && !pkrFeeAmount.safeParse(parsedNightFee).success)
      ) {
        const msg = t("badFee");
        setError(msg);
        announceError(msg);
        setSaving(false);
        return;
      }

      const normalizedCurrency = (feeCurrency.trim() || "PKR").toUpperCase();
      if (normalizedCurrency !== "PKR") {
        const msg = t("badFee");
        setError(msg);
        announceError(msg);
        setSaving(false);
        return;
      }

      const updated = await doctorService.updatePractitionerProfile({
        bio: bio.trim() || undefined,
        ...(verificationStatus !== "approved" && qualification.trim()
          ? { qualification: qualification.trim() }
          : {}),
        practiceAddress: practiceAddress.trim() || undefined,
        languages: languages
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        serviceMode,
        feeAmount: parsedFee,
        feeNightAmount: parsedNightFee,
        feeCurrency: normalizedCurrency,
      });
      const updatedRole =
        updated.roles?.find((r) => r.isActive !== false) ?? updated.roles?.[0];
      const nextDayRaw = updated.feeAmount ?? updatedRole?.feeAmount;
      const nextNightRaw = updated.feeNightAmount ?? updatedRole?.feeNightAmount;
      setPracDetails({
        ...updated,
        feeAmount:
          nextDayRaw !== null && nextDayRaw !== undefined && nextDayRaw !== ""
            ? Number(nextDayRaw)
            : (parsedFee ?? null),
        feeNightAmount:
          nextNightRaw !== null && nextNightRaw !== undefined && nextNightRaw !== ""
            ? Number(nextNightRaw)
            : (parsedNightFee ?? null),
        feeCurrency:
          updated.feeCurrency || updatedRole?.feeCurrency || normalizedCurrency,
      });
      announceSuccess(t("saved"));
    } catch (err) {
      const msg = getUserFacingErrorMessage(err, t("profileUpdateFailed"));
      setError(msg);
      announceError(msg);
      setErrorRef(getErrorReferenceLabel(err, locale));
    } finally {
      setSaving(false);
    }
  };

  const prac = profile?.practitioner;
  const verificationStatus =
    pracDetails?.verificationStatus || prac?.verificationStatus || "pending";
  const isApproved = verificationStatus === "approved";
  const primaryOrg = profile?.organizations?.[0];
  const primaryDepartment =
    pracDetails?.roles?.find((r) => r.isActive !== false)?.department ??
    pracDetails?.roles?.[0]?.department ??
    null;

  const handleCreateClinic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clinicName.trim()) return;
    setCreatingClinic(true);
    try {
      const created = await doctorService.createClinic({
        name: clinicName.trim(),
        city: clinicCity.trim() || undefined,
        address: clinicAddress.trim() || undefined,
        phone: clinicPhone.trim() || undefined,
      });
      setClinics((prev) => [created, ...prev]);
      setClinicName("");
      setClinicCity("");
      setClinicAddress("");
      setClinicPhone("");
      announceSuccess(t("clinicCreated"));
    } catch (err) {
      announceError(getUserFacingErrorMessage(err));
    } finally {
      setCreatingClinic(false);
    }
  };

  return (
    <div className="space-y-7">
      <PageHeader
        title={t("profile")}
        description={t("profileDescription")}
        action={
          <div className="flex flex-wrap items-center gap-2">
            {!loading && profile && (
              <StatusChip domain="doctor-verification" value={verificationStatus} />
            )}
            <Link
              href="/sessions"
              className="rounded-hd-field border-hd-border bg-hd-surface text-hd-small hover:bg-hd-surface-muted min-h-hd-target inline-flex items-center border px-3 font-medium"
            >
              {tr("activeSessionsTitle")}
            </Link>
          </div>
        }
      />

      {error && (
        <ErrorState
          retry={profile ? undefined : () => setRevision((previous) => previous + 1)}
        >
          <div className="space-y-1">
            <p>{error}</p>
            {errorRef && <p className="text-xs opacity-90">{errorRef}</p>}
          </div>
        </ErrorState>
      )}
      {loading && <LoadingSkeleton />}

      {!loading && profile && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Stethoscope className="text-hd-secondary h-5 w-5" />
                    <CardTitle className="text-hd-body text-hd-primary dark:text-hd-text-primary font-bold">
                      {t("locked")}
                    </CardTitle>
                  </div>
                  <Badge variant="outline" className="gap-1">
                    <Lock className="h-3.5 w-3.5" />
                    {tr("lockedBadge")}
                  </Badge>
                </div>
                <CardDescription className="text-hd-caption">
                  {t("lockedDescription")}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="doc-name">{t("legalName")}</Label>
                  <Input
                    id="doc-name"
                    value={profile?.fullName || profile?.email || t("notProvided")}
                    readOnly
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="doc-pmdc">{t("registration")}</Label>
                    <Input
                      id="doc-pmdc"
                      value={
                        pracDetails?.registrationNumber ||
                        prac?.registrationNumber ||
                        t("notProvided")
                      }
                      readOnly
                      className="text-hd-caption font-mono"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="doc-specialty">{t("category")}</Label>
                    <Input
                      id="doc-specialty"
                      value={pracDetails?.category || prac?.category || t("notProvided")}
                      readOnly
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="doc-email">{t("email")}</Label>
                    <Input
                      id="doc-email"
                      value={profile?.email || t("notProvided")}
                      readOnly
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="doc-phone">{t("phone")}</Label>
                    <Input
                      id="doc-phone"
                      dir="ltr"
                      value={
                        profile?.phone
                          ? formatPakistanPhone(profile.phone)
                          : t("notProvided")
                      }
                      readOnly
                    />
                  </div>
                </div>

                <CnicRevealSection maskedValue={profile.identityNumberMasked} />

                <div className="rounded-hd-field border-hd-border text-hd-caption text-hd-text-secondary bg-hd-surface-muted flex flex-wrap items-center justify-between gap-3 border p-3">
                  <div className="flex min-w-0 flex-1 items-start gap-2">
                    <Lock className="text-hd-primary mt-0.5 h-4 w-4 shrink-0" />
                    <span>{tr("professionalReviewNotice")}</span>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      changeRequestsRef.current?.openForField("registration_number")
                    }
                  >
                    {tr("requestPmdcChange")}
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="text-hd-secondary h-5 w-5" />
                  <CardTitle className="text-hd-body text-hd-primary dark:text-hd-text-primary font-bold">
                    {t("directory")}
                  </CardTitle>
                </div>
                <CardDescription className="text-hd-caption">
                  {t("directoryDetail")}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <Label htmlFor="doc-qualification">{t("qualification")}</Label>
                      {isApproved && (
                        <Badge variant="outline" className="gap-1">
                          <Lock className="h-3 w-3" />
                          {tr("lockedBadge")}
                        </Badge>
                      )}
                    </div>
                    <Input
                      id="doc-qualification"
                      value={qualification}
                      readOnly={isApproved}
                      onChange={(e) => setQualification(e.target.value)}
                      placeholder="e.g. MBBS, FCPS (Medicine)"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="doc-address">
                      {tr("missingFieldLabels.practice_address")}
                    </Label>
                    <Input
                      id="doc-address"
                      value={practiceAddress}
                      onChange={(e) => setPracticeAddress(e.target.value)}
                      placeholder="Sector F-8/3, Islamabad"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="doc-bio">{t("bio")}</Label>
                    <Input
                      id="doc-bio"
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Short clinical background for patients"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="doc-languages">{t("languages")}</Label>
                      <Input
                        id="doc-languages"
                        value={languages}
                        onChange={(e) => setLanguages(e.target.value)}
                        placeholder="English, Urdu"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="doc-mode">{t("serviceMode")}</Label>
                      <Select
                        id="doc-mode"
                        value={serviceMode}
                        onChange={(e) =>
                          setServiceMode(
                            e.target.value as "online" | "in_person" | "both"
                          )
                        }
                        className="rounded-hd-field border-hd-border text-hd-small bg-hd-surface-muted min-h-hd-target w-full border px-3"
                      >
                        <option value="both">{t("both")}</option>
                        <option value="online">{t("online")}</option>
                        <option value="in_person">{t("inPerson")}</option>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="doc-fee">{t("fee")}</Label>
                      <Input
                        id="doc-fee"
                        aria-describedby={
                          pracDetails?.feeAmount != null ? "doc-saved-fee" : undefined
                        }
                        type="number"
                        min="0"
                        max="50000"
                        step="1"
                        value={feeAmount}
                        onChange={(e) => setFeeAmount(e.target.value)}
                        placeholder="1500"
                      />
                      {pracDetails?.feeAmount != null && (
                        <p
                          id="doc-saved-fee"
                          className="text-hd-small text-hd-text-secondary"
                        >
                          {t("savedFee", {
                            fee: formatCurrencyPkr(
                              Number(pracDetails.feeAmount),
                              locale,
                              pracDetails.feeCurrency || "PKR"
                            ),
                          })}
                        </p>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="doc-fee-night">{t("feeNight")}</Label>
                      <Input
                        id="doc-fee-night"
                        aria-describedby={
                          pracDetails?.feeNightAmount != null
                            ? "doc-saved-night-fee"
                            : undefined
                        }
                        type="number"
                        min="0"
                        max="50000"
                        step="1"
                        value={feeNightAmount}
                        onChange={(e) => setFeeNightAmount(e.target.value)}
                        placeholder="2500"
                      />
                      {pracDetails?.feeNightAmount != null && (
                        <p
                          id="doc-saved-night-fee"
                          className="text-hd-small text-hd-text-secondary"
                        >
                          {t("savedNightFee", {
                            fee: formatCurrencyPkr(
                              Number(pracDetails.feeNightAmount),
                              locale,
                              pracDetails.feeCurrency || "PKR"
                            ),
                          })}
                        </p>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="doc-currency">{t("currency")}</Label>
                      <Input
                        id="doc-currency"
                        value={feeCurrency}
                        readOnly
                        placeholder="PKR"
                      />
                    </div>
                  </div>

                  <Button type="submit" disabled={saving || loading} className="gap-1.5">
                    <Save className="h-4 w-4" />
                    {t(saving ? "profileSaving" : "profileSave")}
                  </Button>
                </form>

                {primaryOrg && (
                  <div className="rounded-hd-field border-hd-border text-hd-caption mt-4 space-y-1 border p-3">
                    <div className="flex items-center gap-2">
                      <Building2 className="text-hd-secondary h-4 w-4" />
                      <span>
                        {t("affiliation")} <strong>{primaryOrg.name}</strong> (
                        {statusCat.has(`clinic-hospital-status-${primaryOrg.status}`)
                          ? statusCat(`clinic-hospital-status-${primaryOrg.status}`)
                          : primaryOrg.status}
                        )
                      </span>
                    </div>
                    {primaryDepartment && (
                      <p className="text-hd-text-secondary ps-6">
                        {t("departmentLabel")}: <strong>{primaryDepartment.name}</strong>
                      </p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Building2 className="text-hd-secondary h-5 w-5" />
                <CardTitle className="text-hd-body text-hd-primary dark:text-hd-text-primary font-bold">
                  {t("myClinics")}
                </CardTitle>
              </div>
              <CardDescription className="text-hd-caption">
                {t("myClinicsDescription")}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {clinics.length === 0 ? (
                <p className="text-hd-caption text-hd-text-secondary">
                  {t("noClinicsYet")}
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {clinics.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-hd-field border-hd-border border p-3 text-sm"
                    >
                      <p className="font-semibold">{c.name}</p>
                      <p className="text-hd-caption text-hd-text-secondary">
                        {[c.city, c.address].filter(Boolean).join(" • ") || c.status}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              <form
                onSubmit={handleCreateClinic}
                className="grid grid-cols-1 gap-3 sm:grid-cols-2"
              >
                <div className="space-y-1">
                  <Label htmlFor="clinic-name">{t("clinicName")}</Label>
                  <Input
                    id="clinic-name"
                    required
                    value={clinicName}
                    onChange={(e) => setClinicName(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="clinic-city">{t("clinicCity")}</Label>
                  <Input
                    id="clinic-city"
                    value={clinicCity}
                    onChange={(e) => setClinicCity(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="clinic-address">{t("clinicAddress")}</Label>
                  <Input
                    id="clinic-address"
                    value={clinicAddress}
                    onChange={(e) => setClinicAddress(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="clinic-phone">{t("clinicPhone")}</Label>
                  <Input
                    id="clinic-phone"
                    value={clinicPhone}
                    onChange={(e) => setClinicPhone(e.target.value)}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Button type="submit" disabled={creatingClinic || !clinicName.trim()}>
                    {t("createClinic")}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-hd-body text-hd-primary dark:text-hd-text-primary font-bold">
                Organization Affiliations
              </CardTitle>
              <CardDescription className="text-hd-caption">
                Request to join a verified hospital or clinic, track approval status, or
                leave an affiliation.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {affiliations.length > 0 && (
                <div className="space-y-2">
                  {affiliations.map((a) => (
                    <div
                      key={a.id}
                      className="rounded-hd-field border-hd-border flex flex-wrap items-center justify-between gap-2 border p-3 text-sm"
                    >
                      <div>
                        <p className="font-semibold">
                          {a.organizationName} {a.isIndividual ? "(Own Clinic)" : ""}
                        </p>
                        <p className="text-hd-caption text-hd-text-secondary">
                          {a.specialtyCode}
                          {a.departmentName ? ` · ${a.departmentName}` : ""} · Status:{" "}
                          {a.affiliationStatus}
                        </p>
                      </div>
                      {!a.isIndividual &&
                        (a.affiliationStatus === "active" ||
                          a.affiliationStatus === "pending") && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="min-h-hd-target text-hd-danger"
                            disabled={affSubmitting}
                            onClick={async () => {
                              setAffSubmitting(true);
                              try {
                                await orgService.leaveAffiliation(a.id);
                                await loadProfile();
                              } finally {
                                setAffSubmitting(false);
                              }
                            }}
                          >
                            Leave
                          </Button>
                        )}
                    </div>
                  ))}
                </div>
              )}

              {directoryOrgs.length > 0 && (
                <div className="flex flex-wrap items-end gap-3">
                  <div className="min-w-[220px] flex-1 space-y-1">
                    <Label htmlFor="aff-org">Select Verified Organization</Label>
                    <select
                      id="aff-org"
                      value={targetOrgId}
                      onChange={(e) => setTargetOrgId(e.target.value)}
                      className="border-hd-border bg-hd-surface min-h-hd-target w-full rounded-xl border px-3 text-sm"
                    >
                      {directoryOrgs.map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <Button
                    type="button"
                    className="min-h-hd-target"
                    disabled={affSubmitting || !targetOrgId}
                    onClick={async () => {
                      setAffSubmitting(true);
                      try {
                        await orgService.requestAffiliation(targetOrgId);
                        await loadProfile();
                      } finally {
                        setAffSubmitting(false);
                      }
                    }}
                  >
                    Request Affiliation
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          <ContactVerificationCard
            user={profile}
            onUpdated={async () => {
              await loadProfile();
            }}
          />

          <LockedChangeRequestsCard
            role="practitioner"
            isApprovedPractitioner={isApproved}
            actionRef={changeRequestsRef}
          />
        </div>
      )}
    </div>
  );
}

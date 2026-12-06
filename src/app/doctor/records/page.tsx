"use client";

import { Select } from "@/components/ui/auth-fields";

import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

import { useEffect, useState } from "react";
import {
  ShieldCheck,
  RefreshCw,
  Activity,
  Pill,
  AlertTriangle,
  Stethoscope,
} from "lucide-react";
import {
  EmptyState,
  ErrorState,
  LoadingSkeleton,
  PageHeader,
} from "@/components/ui/states";
import { formatDate } from "@/lib/display-formats";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  doctorService,
  FhirBundleEntry,
  SharedPatientItem,
  SharedPatientSummary,
} from "@/features/doctor/doctor-service";
import { getUserFacingErrorMessage } from "@/lib/api-client";

export default function DoctorRecordsPage() {
  const locale = useLocale();
  const dataType = useTranslations("consentDataTypes");
  const shared = useTranslations("sharedPatients");
  const descriptor = useTranslations("descriptors");
  const t = useTranslations("clinical");
  const [summaryRevision, setSummaryRevision] = useState(0);
  const [rosterRevision, setRosterRevision] = useState(0);
  const [patients, setPatients] = useState<SharedPatientItem[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<string>("");
  const [summary, setSummary] = useState<SharedPatientSummary | null>(null);
  const [fhirError, setFhirError] = useState<string | null>(null);
  const [fhirEntries, setFhirEntries] = useState<FhirBundleEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [inspectEntry, setInspectEntry] = useState<FhirBundleEntry | null>(null);

  useEffect(() => {
    let active = true;
    const requestedId = new URLSearchParams(window.location.search).get("patientId");
    doctorService
      .getSharedPatients()
      .then((list) => {
        if (!active) return;
        setPatients(list);
        const initial =
          list.find((patient) => patient.patientId === requestedId) ??
          list.find((patient) => patient.accessTypes.includes("read")) ??
          list[0];
        setSelectedPatientId(initial?.patientId ?? "");
        if (!initial) setLoading(false);
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setError(getUserFacingErrorMessage(cause));
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [rosterRevision]);

  useEffect(() => {
    if (!selectedPatientId) return;
    let active = true;
    doctorService
      .getSharedPatientSummary(selectedPatientId)
      .then(async (data) => {
        if (!active) return;
        setSummary(data);
        try {
          const bundle = await doctorService.getPatientFhirBundle(selectedPatientId);
          if (active) setFhirEntries(Array.isArray(bundle?.entry) ? bundle.entry : []);
        } catch (cause) {
          if (active) setFhirError(getUserFacingErrorMessage(cause));
        }
      })
      .catch((cause: unknown) => {
        if (active) setError(getUserFacingErrorMessage(cause));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedPatientId, summaryRevision]);

  function reloadSummary(patientId = selectedPatientId) {
    setSelectedPatientId(patientId);
    setLoading(true);
    setError(null);
    setFhirError(null);
    setSummary(null);
    setFhirEntries([]);
    setInspectEntry(null);
    setSummaryRevision((previous) => previous + 1);
  }

  const selectedPatient = patients.find((p) => p.patientId === selectedPatientId);

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("records")}
        description={t("recordsDescription")}
        action={
          <Button
            variant="outline"
            onClick={() => reloadSummary()}
            disabled={loading || !selectedPatientId}
          >
            <RefreshCw
              aria-hidden="true"
              className={loading ? "size-4 animate-spin" : "size-4"}
            />
            {t("refresh")}
          </Button>
        }
      />
      {error && (
        <ErrorState
          retry={() => {
            if (selectedPatientId) reloadSummary();
            else {
              setError(null);
              setLoading(true);
              setRosterRevision((previous) => previous + 1);
            }
          }}
        >
          {error}
        </ErrorState>
      )}

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <label
                htmlFor="doctor-patient-select"
                className="text-hd-caption text-hd-primary dark:text-hd-text-primary font-semibold"
              >
                {t("patient")}
              </label>
              <Select
                id="doctor-patient-select"
                value={selectedPatientId}
                onChange={(e) => reloadSummary(e.target.value)}
                className="rounded-hd-field border-hd-border text-hd-caption text-hd-primary dark:text-hd-text-primary bg-hd-surface-muted h-9 border px-3"
              >
                {patients.length === 0 ? (
                  <option value="">{t("noPatients")}</option>
                ) : (
                  patients.map((p) => {
                    const name =
                      [p.givenName, p.familyName].filter(Boolean).join(" ").trim() ||
                      p.patientReference;
                    return (
                      <option key={p.patientId} value={p.patientId}>
                        {name}
                      </option>
                    );
                  })
                )}
              </Select>
            </div>

            {selectedPatient && (
              <div className="text-hd-caption flex flex-wrap items-center gap-1.5">
                <ShieldCheck className="text-hd-secondary h-3.5 w-3.5" />
                {selectedPatient.dataTypes.map((dt) => (
                  <Badge key={dt} variant="primary" className="text-hd-caption">
                    {dataType.has(dt) ? dataType(dt) : dt}
                  </Badge>
                ))}
                <span className="text-hd-caption text-hd-text-disabled ms-1">
                  {shared("expires", {
                    date: formatDate(selectedPatient.expiresAt, locale),
                  })}
                </span>
              </div>
            )}
          </div>
        </CardHeader>

        <CardContent>
          {loading ? (
            <LoadingSkeleton />
          ) : !summary ? (
            error ? null : (
              <EmptyState>{t("noData")}</EmptyState>
            )
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-hd-small flex items-center gap-2 font-bold">
                      <AlertTriangle className="text-hd-warning h-4 w-4" />
                      {shared("allergies", { count: String(summary.allergies.length) })}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-hd-caption space-y-2">
                    {summary.allergies.length === 0 ? (
                      <p className="text-hd-text-disabled">{t("noAllergies")}</p>
                    ) : (
                      summary.allergies.map((a) => (
                        <div
                          key={a.id}
                          className="rounded-hd-field border-hd-border border p-2.5"
                        >
                          <div className="text-hd-primary dark:text-hd-text-primary font-semibold">
                            {a.substanceDisplay || a.substanceCode || "Allergy"}
                          </div>
                          <div className="text-hd-caption text-hd-text-disabled">
                            {[a.category, a.criticality, a.severity, a.reaction]
                              .filter(Boolean)
                              .join(" • ")}
                          </div>
                        </div>
                      ))
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-hd-small flex items-center gap-2 font-bold">
                      <Stethoscope className="text-hd-secondary h-4 w-4" />
                      {shared("conditions", {
                        count: String(summary.activeConditions.length),
                      })}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-hd-caption space-y-2">
                    {summary.activeConditions.length === 0 ? (
                      <p className="text-hd-text-disabled">{t("noConditions")}</p>
                    ) : (
                      summary.activeConditions.map((c) => (
                        <div
                          key={c.id}
                          className="rounded-hd-field border-hd-border border p-2.5"
                        >
                          <div className="text-hd-primary dark:text-hd-text-primary font-semibold">
                            {c.codeDisplay || c.code}
                          </div>
                          <div className="text-hd-caption text-hd-text-disabled">
                            {t("clinicalStatus")}{" "}
                            {c.clinicalStatus && descriptor.has(c.clinicalStatus)
                              ? descriptor(c.clinicalStatus)
                              : descriptor("unknown")}
                          </div>
                        </div>
                      ))
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-hd-small flex items-center gap-2 font-bold">
                      <Activity className="text-hd-secondary h-4 w-4" />
                      {shared("vitals", { count: String(summary.latestVitals.length) })}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-hd-caption space-y-2">
                    {summary.latestVitals.length === 0 ? (
                      <p className="text-hd-text-disabled">{t("noVitals")}</p>
                    ) : (
                      summary.latestVitals.map((v) => (
                        <div
                          key={v.id}
                          className="rounded-hd-field border-hd-border flex items-center justify-between border p-2.5"
                        >
                          <div>
                            <div className="text-hd-primary dark:text-hd-text-primary font-semibold">
                              {v.codeDisplay || v.code}
                            </div>
                            <div className="text-hd-caption text-hd-text-disabled">
                              {v.category}
                            </div>
                          </div>
                          <span className="text-hd-secondary font-mono font-bold">
                            {v.valueNumeric ?? v.valueString ?? "—"} {v.unit || ""}
                          </span>
                        </div>
                      ))
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-hd-small flex items-center gap-2 font-bold">
                      <Pill className="text-hd-secondary h-4 w-4" />
                      Current Medications (
                      {summary.currentMedications.statements.length +
                        summary.currentMedications.prescriptions.length}
                      )
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-hd-caption space-y-2">
                    {summary.currentMedications.statements.length === 0 &&
                    summary.currentMedications.prescriptions.length === 0 ? (
                      <p className="text-hd-text-disabled">{t("noMedications")}</p>
                    ) : (
                      <>
                        {summary.currentMedications.statements.map((m) => (
                          <div
                            key={m.id}
                            className="rounded-hd-field border-hd-border border p-2.5"
                          >
                            <div className="text-hd-primary dark:text-hd-text-primary font-semibold">
                              {m.codeDisplay || m.code}
                            </div>
                            <div className="text-hd-caption text-hd-text-disabled">
                              {m.dosageText ||
                                (m.status && descriptor.has(m.status)
                                  ? descriptor(m.status)
                                  : descriptor("unknown"))}
                            </div>
                          </div>
                        ))}
                        {summary.currentMedications.prescriptions.map((m) => (
                          <div
                            key={m.id}
                            className="rounded-hd-field border-hd-border border p-2.5"
                          >
                            <div className="text-hd-primary dark:text-hd-text-primary font-semibold">
                              {m.codeDisplay || m.code}
                            </div>
                            <div className="text-hd-caption text-hd-text-disabled">
                              {m.dosageInstruction ||
                                (m.status && descriptor.has(m.status)
                                  ? descriptor(m.status)
                                  : descriptor("unknown"))}
                            </div>
                          </div>
                        ))}
                      </>
                    )}
                  </CardContent>
                </Card>
              </div>

              {fhirError && (
                <ErrorState retry={() => reloadSummary()}>{fhirError}</ErrorState>
              )}
              {fhirEntries.length > 0 && (
                <div className="space-y-2">
                  <h2 className="text-hd-small text-hd-primary dark:text-hd-text-primary font-bold">
                    {t("fhirResources", { count: String(fhirEntries.length) })}
                  </h2>
                  <div className="divide-hd-border rounded-hd-large border-hd-border divide-y border px-4">
                    {fhirEntries.map((entry, idx) => (
                      <div
                        key={entry.resource?.id || idx}
                        className="text-hd-caption flex flex-wrap items-center justify-between gap-2 py-2.5"
                      >
                        <div className="flex min-w-0 flex-wrap items-center gap-2">
                          <Badge variant="primary" className="text-hd-caption">
                            {entry.resource?.resourceType || t("resource")}
                          </Badge>
                          <span className="text-hd-caption text-hd-text-disabled font-mono">
                            {entry.resource?.id}
                          </span>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-hd-caption h-7"
                          aria-expanded={inspectEntry === entry}
                          onClick={() =>
                            setInspectEntry(inspectEntry === entry ? null : entry)
                          }
                        >
                          {t(inspectEntry === entry ? "hideJson" : "inspectJson")}
                        </Button>
                      </div>
                    ))}
                  </div>
                  {inspectEntry && (
                    <pre
                      tabIndex={0}
                      role="region"
                      aria-label={t("jsonPreview")}
                      dir="ltr"
                      className="rounded-hd-field bg-hd-background text-hd-caption text-hd-text-primary max-h-64 overflow-auto p-3 font-mono"
                    >
                      {JSON.stringify(inspectEntry.resource, null, 2)}
                    </pre>
                  )}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

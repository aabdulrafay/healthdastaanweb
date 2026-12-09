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
  FileText,
  Download,
  Eye,
  X,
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
  SharedDocumentItem,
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
  const [sharedDocuments, setSharedDocuments] = useState<SharedDocumentItem[]>([]);
  const [documentsError, setDocumentsError] = useState<string | null>(null);
  const [previewDoc, setPreviewDoc] = useState<SharedDocumentItem | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewMime, setPreviewMime] = useState<string>("");
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);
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

  const selectedPatient = patients.find((p) => p.patientId === selectedPatientId);
  const hasDocumentConsent = Boolean(
    selectedPatient?.dataTypes.includes("documents") ||
    selectedPatient?.dataTypes.includes("all")
  );

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    if (!selectedPatientId) return;
    let active = true;
    doctorService
      .getSharedPatientSummary(selectedPatientId)
      .then(async (data) => {
        if (!active) return;
        setSummary(data);
        if (hasDocumentConsent) {
          try {
            const docs = await doctorService.getSharedPatientDocuments(selectedPatientId);
            if (active) setSharedDocuments(docs);
          } catch (cause) {
            if (active) setDocumentsError(getUserFacingErrorMessage(cause));
          }
        }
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
  }, [selectedPatientId, summaryRevision, hasDocumentConsent]);

  function closeDocumentPreview() {
    setPreviewDoc(null);
    setPreviewError(null);
    setPreviewLoading(false);
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setPreviewMime("");
  }

  async function handleOpenDocument(doc: SharedDocumentItem, downloadOnly = false) {
    if (!selectedPatientId) return;
    const allowedMimes = new Set(["application/pdf", "image/jpeg", "image/png"]);
    const normalizedMime = (doc.contentType || "").toLowerCase();
    if (!downloadOnly && !allowedMimes.has(normalizedMime)) {
      setPreviewDoc(doc);
      setPreviewError(t("unsupportedDocumentType"));
      return;
    }

    if (!downloadOnly) {
      setPreviewDoc(doc);
      setPreviewError(null);
      setPreviewLoading(true);
      setPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
    }

    try {
      const proxyUrl = doctorService.getSharedDocumentProxyUrl(
        selectedPatientId,
        doc.id,
        downloadOnly ? "attachment" : "inline"
      );
      const res = await fetch(proxyUrl, {
        credentials: "include",
        cache: "no-store",
      });
      if (!res.ok) {
        let message = t("documentPreviewError");
        try {
          const errJson = (await res.json()) as { errorCode?: string; message?: string };
          if (errJson?.message) message = errJson.message;
        } catch {
          // ignore non-json error bodies
        }
        throw new Error(message);
      }

      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      if (downloadOnly) {
        const anchor = document.createElement("a");
        anchor.href = objectUrl;
        anchor.download = doc.fileName || "document";
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
      } else {
        setPreviewMime(normalizedMime || blob.type || "application/pdf");
        setPreviewUrl(objectUrl);
      }
    } catch (cause) {
      setPreviewError(
        cause instanceof Error && cause.message
          ? cause.message
          : t("documentPreviewError")
      );
    } finally {
      if (!downloadOnly) setPreviewLoading(false);
    }
  }

  function reloadSummary(patientId = selectedPatientId) {
    setSelectedPatientId(patientId);
    setLoading(true);
    setError(null);
    setDocumentsError(null);
    setSharedDocuments([]);
    closeDocumentPreview();
    setFhirError(null);
    setSummary(null);
    setFhirEntries([]);
    setInspectEntry(null);
    setSummaryRevision((previous) => previous + 1);
  }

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
                      {shared("currentMedications", {
                        count: String(
                          summary.currentMedications.statements.length +
                            summary.currentMedications.prescriptions.length
                        ),
                      })}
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

              {hasDocumentConsent && (
                <div className="space-y-3">
                  <h2 className="text-hd-small text-hd-primary dark:text-hd-text-primary flex items-center gap-2 font-bold">
                    <FileText className="text-hd-secondary h-4 w-4" />
                    {t("sharedDocuments", { count: String(sharedDocuments.length) })}
                  </h2>
                  {documentsError ? (
                    <ErrorState retry={() => reloadSummary()}>
                      {documentsError}
                    </ErrorState>
                  ) : sharedDocuments.length === 0 ? (
                    <p className="text-hd-caption text-hd-text-disabled">
                      {t("noDocuments")}
                    </p>
                  ) : (
                    <div className="divide-hd-border rounded-hd-large border-hd-border divide-y border px-4">
                      {sharedDocuments.map((doc) => (
                        <div
                          key={doc.id}
                          className="text-hd-caption flex flex-wrap items-center justify-between gap-3 py-2.5"
                        >
                          <div className="min-w-0">
                            <div className="text-hd-primary dark:text-hd-text-primary truncate font-semibold">
                              {doc.fileName}
                            </div>
                            <div className="text-hd-caption text-hd-text-disabled">
                              {[doc.docType, doc.contentType].filter(Boolean).join(" • ")}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-hd-caption h-7"
                              onClick={() => handleOpenDocument(doc, false)}
                            >
                              <Eye className="me-1 h-3.5 w-3.5" aria-hidden="true" />
                              {t("viewDocument")}
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-hd-caption h-7"
                              onClick={() => handleOpenDocument(doc, true)}
                            >
                              <Download className="me-1 h-3.5 w-3.5" aria-hidden="true" />
                              {t("downloadDocument")}
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {previewDoc && (
                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-hd-small truncate font-bold">
                          {previewDoc.fileName}
                        </CardTitle>
                        <Button
                          size="sm"
                          variant="ghost"
                          aria-label={t("closePreview")}
                          onClick={closeDocumentPreview}
                        >
                          <X className="h-4 w-4" aria-hidden="true" />
                        </Button>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {previewLoading ? (
                          <p className="text-hd-caption text-hd-text-disabled">
                            {t("loadingDocument")}
                          </p>
                        ) : previewError ? (
                          <ErrorState retry={() => handleOpenDocument(previewDoc, false)}>
                            {previewError}
                          </ErrorState>
                        ) : previewUrl ? (
                          previewMime.startsWith("image/") ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={previewUrl}
                              alt={previewDoc.fileName}
                              className="max-h-[540px] w-full rounded border object-contain"
                            />
                          ) : (
                            <iframe
                              src={previewUrl}
                              title={previewDoc.fileName}
                              className="h-[540px] w-full rounded border"
                            />
                          )
                        ) : null}
                      </CardContent>
                    </Card>
                  )}
                </div>
              )}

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

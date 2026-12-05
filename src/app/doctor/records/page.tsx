"use client";

import { useEffect, useState } from "react";
import {
  FileHeart,
  ShieldCheck,
  RefreshCw,
  AlertCircle,
  Activity,
  Pill,
  AlertTriangle,
  Stethoscope,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  doctorService,
  FhirBundleEntry,
  SharedPatientItem,
  SharedPatientSummary,
} from "@/features/doctor/doctor-service";
import { ApiError, getUserFacingErrorMessage } from "@/lib/api-client";

export default function DoctorRecordsPage() {
  const [patients, setPatients] = useState<SharedPatientItem[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<string>("");
  const [summary, setSummary] = useState<SharedPatientSummary | null>(null);
  const [fhirEntries, setFhirEntries] = useState<FhirBundleEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [inspectEntry, setInspectEntry] = useState<FhirBundleEntry | null>(null);

  useEffect(() => {
    const queryParamPatient =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("patientId") || ""
        : "";

    const init = async () => {
      setLoading(true);
      setError(null);
      try {
        const list = await doctorService.getSharedPatients();
        setPatients(list);
        const initial =
          queryParamPatient ||
          list.find((p) => p.accessTypes.includes("read"))?.patientId ||
          list[0]?.patientId ||
          "";
        setSelectedPatientId(initial);
      } catch (err) {
        if (err instanceof ApiError && err.statusCode === 403) {
          setError("Access not permitted – consent missing or expired");
        } else {
          setError(getUserFacingErrorMessage(err, "Unable to load shared patients."));
        }
      } finally {
        setLoading(false);
      }
    };

    void init();
  }, []);

  const loadPatientData = async (patientId: string) => {
    if (!patientId) {
      setSummary(null);
      setFhirEntries([]);
      return;
    }
    setLoading(true);
    setError(null);
    setInspectEntry(null);
    try {
      const sum = await doctorService.getSharedPatientSummary(patientId);
      setSummary(sum);
      try {
        const bundle = await doctorService.getPatientFhirBundle(patientId);
        setFhirEntries(Array.isArray(bundle?.entry) ? bundle.entry : []);
      } catch {
        setFhirEntries([]);
      }
    } catch (err) {
      if (err instanceof ApiError && err.statusCode === 403) {
        setError("Access not permitted – consent missing or expired");
      } else {
        setError(
          getUserFacingErrorMessage(
            err,
            "Unable to load clinical summary for the selected patient."
          )
        );
      }
      setSummary(null);
      setFhirEntries([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!selectedPatientId) return;
    let active = true;
    doctorService
      .getSharedPatientSummary(selectedPatientId)
      .then(async (sum) => {
        if (!active) return;
        setError(null);
        setSummary(sum);
        try {
          const bundle = await doctorService.getPatientFhirBundle(selectedPatientId);
          if (active) {
            setFhirEntries(Array.isArray(bundle?.entry) ? bundle.entry : []);
          }
        } catch {
          if (active) setFhirEntries([]);
        }
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof ApiError && err.statusCode === 403) {
          setError("Access not permitted – consent missing or expired");
        } else {
          setError(
            getUserFacingErrorMessage(
              err,
              "Unable to load clinical summary for the selected patient."
            )
          );
        }
        setSummary(null);
        setFhirEntries([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedPatientId]);

  const selectedPatient = patients.find((p) => p.patientId === selectedPatientId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#002654] dark:text-white">
              Shared Clinical Summary &amp; FHIR Explorer
            </h1>
            <Badge variant="primary">UC-08</Badge>
          </div>
          <p className="mt-1 text-sm text-[#434750] dark:text-[#94A3B8]">
            Consent-scoped clinical summary from{" "}
            <code className="font-mono text-xs">/v1/shared/patients/:id/summary</code> and
            HL7 FHIR R4 bundle export.
          </p>
        </div>

        <Button
          variant="outline"
          onClick={() => void loadPatientData(selectedPatientId)}
          disabled={loading || !selectedPatientId}
          className="gap-1.5"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <label
                htmlFor="doctor-patient-select"
                className="text-xs font-semibold text-[#002654] dark:text-white"
              >
                Patient:
              </label>
              <select
                id="doctor-patient-select"
                value={selectedPatientId}
                onChange={(e) => setSelectedPatientId(e.target.value)}
                className="h-9 rounded-lg border border-[rgba(11,60,120,0.2)] bg-[var(--surface-container-low)] px-3 text-xs text-[#002654] dark:text-white"
              >
                {patients.length === 0 ? (
                  <option value="">No consented patients</option>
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
              </select>
            </div>

            {selectedPatient && (
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <ShieldCheck className="h-3.5 w-3.5 text-[#006b5f]" />
                {selectedPatient.dataTypes.map((dt) => (
                  <Badge key={dt} variant="primary" className="text-[10px]">
                    {dt}
                  </Badge>
                ))}
                <span className="ml-1 text-[11px] text-[#737781]">
                  Expires {new Date(selectedPatient.expiresAt).toLocaleDateString()}
                </span>
              </div>
            )}
          </div>
        </CardHeader>

        <CardContent>
          {loading ? (
            <div className="py-12 text-center text-sm text-[#434750]">
              Loading consented clinical summary...
            </div>
          ) : !summary ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[rgba(11,60,120,0.16)] bg-[var(--surface-container-low)] py-12 text-center">
              <FileHeart className="mb-3 h-10 w-10 text-[#006b5f] opacity-50" />
              <h3 className="text-sm font-bold text-[#002654] dark:text-white">
                No Consented Clinical Data Available
              </h3>
              <p className="mt-1 max-w-md text-xs text-[#434750] dark:text-[#94A3B8]">
                {error ||
                  "Select a patient with an active read consent to inspect their summary."}
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2 text-sm font-bold">
                      <AlertTriangle className="h-4 w-4 text-amber-600" />
                      Allergies ({summary.allergies.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-xs">
                    {summary.allergies.length === 0 ? (
                      <p className="text-[#737781]">No allergies in consented scope.</p>
                    ) : (
                      summary.allergies.map((a) => (
                        <div
                          key={a.id}
                          className="rounded-lg border border-[rgba(11,60,120,0.08)] p-2.5"
                        >
                          <div className="font-semibold text-[#002654] dark:text-white">
                            {a.substanceDisplay || a.substanceCode || "Allergy"}
                          </div>
                          <div className="text-[11px] text-[#737781]">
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
                    <CardTitle className="flex items-center gap-2 text-sm font-bold">
                      <Stethoscope className="h-4 w-4 text-[#006b5f]" />
                      Active Conditions ({summary.activeConditions.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-xs">
                    {summary.activeConditions.length === 0 ? (
                      <p className="text-[#737781]">No conditions in consented scope.</p>
                    ) : (
                      summary.activeConditions.map((c) => (
                        <div
                          key={c.id}
                          className="rounded-lg border border-[rgba(11,60,120,0.08)] p-2.5"
                        >
                          <div className="font-semibold text-[#002654] dark:text-white">
                            {c.codeDisplay || c.code}
                          </div>
                          <div className="text-[11px] text-[#737781]">
                            Status: {c.clinicalStatus || "active"}
                          </div>
                        </div>
                      ))
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2 text-sm font-bold">
                      <Activity className="h-4 w-4 text-[#006b5f]" />
                      Latest Vitals &amp; Observations ({summary.latestVitals.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-xs">
                    {summary.latestVitals.length === 0 ? (
                      <p className="text-[#737781]">No vitals in consented scope.</p>
                    ) : (
                      summary.latestVitals.map((v) => (
                        <div
                          key={v.id}
                          className="flex items-center justify-between rounded-lg border border-[rgba(11,60,120,0.08)] p-2.5"
                        >
                          <div>
                            <div className="font-semibold text-[#002654] dark:text-white">
                              {v.codeDisplay || v.code}
                            </div>
                            <div className="text-[11px] text-[#737781]">{v.category}</div>
                          </div>
                          <span className="font-mono font-bold text-[#006b5f]">
                            {v.valueNumeric ?? v.valueString ?? "—"} {v.unit || ""}
                          </span>
                        </div>
                      ))
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2 text-sm font-bold">
                      <Pill className="h-4 w-4 text-[#006b5f]" />
                      Current Medications (
                      {summary.currentMedications.statements.length +
                        summary.currentMedications.prescriptions.length}
                      )
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-xs">
                    {summary.currentMedications.statements.length === 0 &&
                    summary.currentMedications.prescriptions.length === 0 ? (
                      <p className="text-[#737781]">No medications in consented scope.</p>
                    ) : (
                      <>
                        {summary.currentMedications.statements.map((m) => (
                          <div
                            key={m.id}
                            className="rounded-lg border border-[rgba(11,60,120,0.08)] p-2.5"
                          >
                            <div className="font-semibold text-[#002654] dark:text-white">
                              {m.codeDisplay || m.code}
                            </div>
                            <div className="text-[11px] text-[#737781]">
                              {m.dosageText || m.status}
                            </div>
                          </div>
                        ))}
                        {summary.currentMedications.prescriptions.map((m) => (
                          <div
                            key={m.id}
                            className="rounded-lg border border-[rgba(11,60,120,0.08)] p-2.5"
                          >
                            <div className="font-semibold text-[#002654] dark:text-white">
                              {m.codeDisplay || m.code}
                            </div>
                            <div className="text-[11px] text-[#737781]">
                              {m.dosageInstruction || m.status}
                            </div>
                          </div>
                        ))}
                      </>
                    )}
                  </CardContent>
                </Card>
              </div>

              {fhirEntries.length > 0 && (
                <div className="space-y-2">
                  <h2 className="text-sm font-bold text-[#002654] dark:text-white">
                    FHIR R4 Bundle Resources ({fhirEntries.length})
                  </h2>
                  <div className="divide-y divide-[rgba(11,60,120,0.08)] rounded-xl border border-[rgba(11,60,120,0.1)] px-4">
                    {fhirEntries.map((entry, idx) => (
                      <div
                        key={entry.resource?.id || idx}
                        className="flex items-center justify-between py-2.5 text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <Badge variant="primary" className="text-[10px]">
                            {entry.resource?.resourceType || "Resource"}
                          </Badge>
                          <span className="font-mono text-[11px] text-[#737781]">
                            {entry.resource?.id}
                          </span>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 text-xs"
                          onClick={() =>
                            setInspectEntry(inspectEntry === entry ? null : entry)
                          }
                        >
                          {inspectEntry === entry ? "Hide JSON" : "Inspect JSON"}
                        </Button>
                      </div>
                    ))}
                  </div>
                  {inspectEntry && (
                    <pre className="max-h-64 overflow-auto rounded-lg bg-[#0b131e] p-3 font-mono text-[11px] text-[#e2e8f0]">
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

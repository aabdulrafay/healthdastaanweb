"use client";

import { useEffect, useState } from "react";
import {
  ShieldCheck,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  FlaskConical,
  Stethoscope,
  EyeOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  doctorService,
  SharedPatientItem,
  SharedPatientSummary,
} from "@/features/doctor/doctor-service";
import { ApiError, getUserFacingErrorMessage } from "@/lib/api-client";

export default function OrganizationSharedPatientsPage() {
  const [patients, setPatients] = useState<SharedPatientItem[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [summary, setSummary] = useState<SharedPatientSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [writeSuccess, setWriteSuccess] = useState<string | null>(null);
  const [writeError, setWriteError] = useState<string | null>(null);

  // Add Lab Result form state (UC-09)
  const [obsCategory, setObsCategory] = useState<"laboratory" | "vital-signs">(
    "laboratory"
  );
  const [obsCode, setObsCode] = useState("718-7");
  const [obsDisplay, setObsDisplay] = useState("Hemoglobin");
  const [obsValue, setObsValue] = useState("");
  const [obsUnit, setObsUnit] = useState("g/dL");
  const [obsSubmitting, setObsSubmitting] = useState(false);
  const [obsFieldError, setObsFieldError] = useState<string | null>(null);

  // Add Diagnosis form state (UC-09)
  const [condCode, setCondCode] = useState("E11.9");
  const [condDisplay, setCondDisplay] = useState("");
  const [condStatus, setCondStatus] = useState("active");
  const [condSubmitting, setCondSubmitting] = useState(false);
  const [condFieldError, setCondFieldError] = useState<string | null>(null);

  const loadSharedPatients = async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await doctorService.getSharedPatients();
      setPatients(list);
      if (list.length > 0 && !list.some((p) => p.patientId === selectedId)) {
        setSelectedId(list[0].patientId);
      } else if (list.length === 0) {
        setSelectedId("");
        setSummary(null);
      }
    } catch (err) {
      if (err instanceof ApiError && err.statusCode === 403) {
        setError("Access not permitted – consent missing or expired");
      } else {
        setError(
          getUserFacingErrorMessage(
            err,
            "Unable to load shared patients for this facility."
          )
        );
      }
      setPatients([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    doctorService
      .getSharedPatients()
      .then((list) => {
        if (!active) return;
        setError(null);
        setPatients(list);
        if (list.length > 0) {
          setSelectedId((prev) =>
            prev && list.some((p) => p.patientId === prev) ? prev : list[0].patientId
          );
        } else {
          setSelectedId("");
          setSummary(null);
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
              "Unable to load shared patients for this facility."
            )
          );
        }
        setPatients([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const selectedPatient = patients.find((p) => p.patientId === selectedId) ?? null;
  const hasReadConsent = Boolean(selectedPatient?.accessTypes.includes("read"));
  const hasWriteConsent = Boolean(selectedPatient?.accessTypes.includes("write"));

  useEffect(() => {
    if (!selectedPatient || !hasReadConsent) {
      return;
    }

    let active = true;
    doctorService
      .getSharedPatientSummary(selectedPatient.patientId)
      .then((res) => {
        if (!active) return;
        setWriteSuccess(null);
        setWriteError(null);
        setSummary(res);
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof ApiError && err.statusCode === 403) {
          setError("Access not permitted – consent missing or expired");
        }
        setSummary(null);
      })
      .finally(() => {
        if (active) setSummaryLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedPatient, hasReadConsent]);

  const handleCreateObservation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient) return;
    setObsFieldError(null);
    setWriteError(null);
    setWriteSuccess(null);

    if (!obsCode.trim() || !obsDisplay.trim() || !obsValue.trim()) {
      setObsFieldError("Code, test name, and numeric result value are required.");
      return;
    }
    const numericVal = Number(obsValue);
    if (Number.isNaN(numericVal)) {
      setObsFieldError("Result value must be a valid number.");
      return;
    }

    setObsSubmitting(true);
    try {
      const created = await doctorService.createSharedObservation(
        selectedPatient.patientId,
        {
          category: obsCategory,
          code: obsCode.trim(),
          codeSystem: "http://loinc.org",
          codeDisplay: obsDisplay.trim(),
          valueNumeric: numericVal,
          unit: obsUnit.trim() || undefined,
          unitCode: obsUnit.trim() || undefined,
          status: "final",
        }
      );
      setWriteSuccess(
        `Observation recorded (${created.id}) and queued for patient timeline & FHIR sync.`
      );
      setObsValue("");
      if (hasReadConsent) {
        const refreshed = await doctorService.getSharedPatientSummary(
          selectedPatient.patientId
        );
        setSummary(refreshed);
      }
    } catch (err) {
      if (err instanceof ApiError && err.statusCode === 403) {
        setWriteError("Access not permitted – consent missing or expired");
      } else {
        setWriteError(getUserFacingErrorMessage(err, "Failed to submit observation."));
      }
    } finally {
      setObsSubmitting(false);
    }
  };

  const handleCreateCondition = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient) return;
    setCondFieldError(null);
    setWriteError(null);
    setWriteSuccess(null);

    if (!condCode.trim() || !condDisplay.trim()) {
      setCondFieldError("Diagnosis code and description are required.");
      return;
    }

    setCondSubmitting(true);
    try {
      const created = await doctorService.createSharedCondition(
        selectedPatient.patientId,
        {
          code: condCode.trim(),
          codeSystem: "http://hl7.org/fhir/sid/icd-10",
          codeDisplay: condDisplay.trim(),
          clinicalStatus: condStatus,
        }
      );
      setWriteSuccess(
        `Confirmed diagnosis recorded (${created.id}) and queued for patient timeline & FHIR sync.`
      );
      setCondDisplay("");
      if (hasReadConsent) {
        const refreshed = await doctorService.getSharedPatientSummary(
          selectedPatient.patientId
        );
        setSummary(refreshed);
      }
    } catch (err) {
      if (err instanceof ApiError && err.statusCode === 403) {
        setWriteError("Access not permitted – consent missing or expired");
      } else {
        setWriteError(getUserFacingErrorMessage(err, "Failed to submit diagnosis."));
      }
    } finally {
      setCondSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#002654] dark:text-white">
              Shared Patients &amp; Clinical Writeback
            </h1>
            <Badge variant="primary">UC-09</Badge>
          </div>
          <p className="mt-1 text-sm text-[#434750] dark:text-[#94A3B8]">
            Consent-gated facility view of shared patients from{" "}
            <code className="font-mono text-xs">/v1/shared/patients</code>.
          </p>
        </div>

        <Button
          variant="outline"
          onClick={() => void loadSharedPatients()}
          disabled={loading}
          className="gap-1.5"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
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

      {writeError && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{writeError}</span>
        </div>
      )}

      {writeSuccess && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{writeSuccess}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Shared Patients List */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-base font-bold text-[#002654] dark:text-white">
              Shared Patients ({patients.length})
            </CardTitle>
            <CardDescription className="text-xs">
              Minimal identity &amp; consent scope only.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {loading ? (
              <p className="py-6 text-center text-xs text-[#737781]">
                Loading patients...
              </p>
            ) : patients.length === 0 ? (
              <div className="rounded-lg border border-dashed p-6 text-center text-xs text-[#737781]">
                No patients have granted consent to this organization.
              </div>
            ) : (
              patients.map((p) => {
                const name =
                  [p.givenName, p.familyName].filter(Boolean).join(" ").trim() ||
                  p.patientReference;
                const active = p.patientId === selectedId;
                return (
                  <button
                    key={p.patientId}
                    type="button"
                    onClick={() => setSelectedId(p.patientId)}
                    className={`w-full rounded-xl border p-3 text-left transition-colors ${
                      active
                        ? "border-[#006b5f] bg-[#006b5f]/5"
                        : "border-[rgba(11,60,120,0.1)] hover:bg-[var(--surface-container-low)]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#002654] dark:text-white">
                        {name}
                      </span>
                      <div className="flex gap-1">
                        {p.accessTypes.map((at) => (
                          <Badge
                            key={at}
                            variant={at === "write" ? "warning" : "cleared"}
                            className="text-[10px] uppercase"
                          >
                            {at}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div className="mt-1 flex flex-wrap gap-1 text-[11px] text-[#737781]">
                      {p.gender && <span className="capitalize">{p.gender}</span>}
                      {typeof p.age === "number" && <span>• Age {p.age}</span>}
                      <span>• Exp {new Date(p.expiresAt).toLocaleDateString()}</span>
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {p.dataTypes.map((dt) => (
                        <Badge key={dt} variant="primary" className="text-[10px]">
                          {dt}
                        </Badge>
                      ))}
                    </div>
                  </button>
                );
              })
            )}
          </CardContent>
        </Card>

        {/* Consented Summary & Write Forms */}
        <div className="space-y-6 lg:col-span-2">
          {!selectedPatient ? (
            <Card>
              <CardContent className="py-12 text-center text-sm text-[#737781]">
                Select a shared patient to view consented data or submit records.
              </CardContent>
            </Card>
          ) : (
            <>
              {/* Read Consent Summary */}
              {hasReadConsent ? (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base font-bold">
                      <ShieldCheck className="h-4 w-4 text-[#006b5f]" />
                      Consented Clinical Summary
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-xs">
                    {summaryLoading ? (
                      <p className="py-4 text-[#737781]">Loading consented summary...</p>
                    ) : !summary ? (
                      <p className="py-4 text-[#737781]">No summary records available.</p>
                    ) : (
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div className="rounded-lg border p-3">
                          <div className="font-bold">
                            Allergies ({summary.allergies.length})
                          </div>
                          {summary.allergies.map((a) => (
                            <div key={a.id} className="mt-1 text-[#434750]">
                              {a.substanceDisplay || a.substanceCode}
                            </div>
                          ))}
                        </div>
                        <div className="rounded-lg border p-3">
                          <div className="font-bold">
                            Active Conditions ({summary.activeConditions.length})
                          </div>
                          {summary.activeConditions.map((c) => (
                            <div key={c.id} className="mt-1 text-[#434750]">
                              {c.codeDisplay || c.code}
                            </div>
                          ))}
                        </div>
                        <div className="rounded-lg border p-3 sm:col-span-2">
                          <div className="font-bold">
                            Latest Vitals ({summary.latestVitals.length})
                          </div>
                          {summary.latestVitals.map((v) => (
                            <div
                              key={v.id}
                              className="mt-1 flex justify-between text-[#434750]"
                            >
                              <span>{v.codeDisplay || v.code}</span>
                              <span className="font-mono font-semibold">
                                {v.valueNumeric ?? v.valueString} {v.unit || ""}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardContent className="flex items-center gap-3 py-5 text-xs text-[#434750]">
                    <EyeOff className="h-5 w-5 shrink-0 text-amber-600" />
                    <span>
                      <strong>Write-Only Consent:</strong> This patient granted write
                      access without read access. Existing clinical records are hidden.
                    </span>
                  </CardContent>
                </Card>
              )}

              {/* Write Consent Forms */}
              {hasWriteConsent && (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-sm font-bold">
                        <FlaskConical className="h-4 w-4 text-[#006b5f]" />
                        Add Lab Result / Observation
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <form
                        onSubmit={(e) => void handleCreateObservation(e)}
                        className="space-y-3"
                      >
                        <div className="space-y-1">
                          <Label htmlFor="obs-category">Category</Label>
                          <select
                            id="obs-category"
                            value={obsCategory}
                            onChange={(e) =>
                              setObsCategory(
                                e.target.value as "laboratory" | "vital-signs"
                              )
                            }
                            className="h-9 w-full rounded-lg border border-[rgba(11,60,120,0.2)] bg-[var(--surface-container-low)] px-3 text-xs"
                          >
                            <option value="laboratory">Laboratory</option>
                            <option value="vital-signs">Vital Signs</option>
                          </select>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-1">
                            <Label htmlFor="obs-code">LOINC Code</Label>
                            <Input
                              id="obs-code"
                              value={obsCode}
                              onChange={(e) => setObsCode(e.target.value)}
                              placeholder="718-7"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label htmlFor="obs-unit">Unit</Label>
                            <Input
                              id="obs-unit"
                              value={obsUnit}
                              onChange={(e) => setObsUnit(e.target.value)}
                              placeholder="g/dL"
                            />
                          </div>
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor="obs-display">Test / Observation Name</Label>
                          <Input
                            id="obs-display"
                            value={obsDisplay}
                            onChange={(e) => setObsDisplay(e.target.value)}
                            placeholder="Hemoglobin"
                          />
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor="obs-value">Numeric Result</Label>
                          <Input
                            id="obs-value"
                            type="number"
                            step="any"
                            value={obsValue}
                            onChange={(e) => setObsValue(e.target.value)}
                            placeholder="13.8"
                          />
                        </div>
                        {obsFieldError && (
                          <p className="text-xs text-red-600">{obsFieldError}</p>
                        )}
                        <Button type="submit" disabled={obsSubmitting} className="w-full">
                          {obsSubmitting ? "Submitting..." : "Add Lab Result"}
                        </Button>
                      </form>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-sm font-bold">
                        <Stethoscope className="h-4 w-4 text-[#006b5f]" />
                        Add Diagnosis / Condition
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <form
                        onSubmit={(e) => void handleCreateCondition(e)}
                        className="space-y-3"
                      >
                        <div className="space-y-1">
                          <Label htmlFor="cond-code">ICD-10 Code</Label>
                          <Input
                            id="cond-code"
                            value={condCode}
                            onChange={(e) => setCondCode(e.target.value)}
                            placeholder="E11.9"
                          />
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor="cond-display">Diagnosis Name</Label>
                          <Input
                            id="cond-display"
                            value={condDisplay}
                            onChange={(e) => setCondDisplay(e.target.value)}
                            placeholder="Type 2 diabetes mellitus"
                          />
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor="cond-status">Clinical Status</Label>
                          <select
                            id="cond-status"
                            value={condStatus}
                            onChange={(e) => setCondStatus(e.target.value)}
                            className="h-9 w-full rounded-lg border border-[rgba(11,60,120,0.2)] bg-[var(--surface-container-low)] px-3 text-xs"
                          >
                            <option value="active">Active</option>
                            <option value="remission">Remission</option>
                            <option value="resolved">Resolved</option>
                          </select>
                        </div>
                        {condFieldError && (
                          <p className="text-xs text-red-600">{condFieldError}</p>
                        )}
                        <Button
                          type="submit"
                          disabled={condSubmitting}
                          className="w-full"
                        >
                          {condSubmitting ? "Submitting..." : "Add Diagnosis"}
                        </Button>
                      </form>
                    </CardContent>
                  </Card>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

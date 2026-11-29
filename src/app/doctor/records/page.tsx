"use client";

import { useEffect, useMemo, useState } from "react";
import { FileHeart, Search, ShieldCheck, RefreshCw, AlertCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  doctorService,
  FhirBundleEntry,
  ReceivedConsentItem,
} from "@/features/doctor/doctor-service";
import { getUserFacingErrorMessage } from "@/lib/api-client";

export default function DoctorRecordsPage() {
  const [consents, setConsents] = useState<ReceivedConsentItem[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<string>("");
  const [entries, setEntries] = useState<FhirBundleEntry[]>([]);
  const [selectedResourceType, setSelectedResourceType] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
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
        const res = await doctorService.getReceivedConsents({
          status: "active",
          limit: 50,
        });
        const items = Array.isArray(res?.items) ? res.items : [];
        setConsents(items);

        const initialPatient = queryParamPatient || items[0]?.patientId || "";
        setSelectedPatientId(initialPatient);
      } catch (err) {
        setError(getUserFacingErrorMessage(err, "Unable to load active consents."));
      } finally {
        setLoading(false);
      }
    };

    void init();
  }, []);

  const loadPatientBundle = async (patientId: string) => {
    if (!patientId) {
      setEntries([]);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const bundle = await doctorService.getPatientFhirBundle(patientId);
      setEntries(Array.isArray(bundle?.entry) ? bundle.entry : []);
    } catch (err) {
      setError(
        getUserFacingErrorMessage(
          err,
          "Unable to fetch FHIR R4 records for the selected patient."
        )
      );
      setEntries([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!selectedPatientId) return;
    let active = true;
    doctorService
      .getPatientFhirBundle(selectedPatientId)
      .then((bundle) => {
        if (!active) return;
        setError(null);
        setEntries(Array.isArray(bundle?.entry) ? bundle.entry : []);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          getUserFacingErrorMessage(
            err,
            "Unable to fetch FHIR R4 records for the selected patient."
          )
        );
        setEntries([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedPatientId]);

  const patientOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of consents) {
      const label =
        [c.patient?.givenName, c.patient?.familyName].filter(Boolean).join(" ").trim() ||
        c.patientId;
      map.set(c.patientId, label);
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [consents]);

  const filteredEntries = useMemo(() => {
    return entries.filter((entry) => {
      const rt = entry.resource?.resourceType || "Unknown";
      if (selectedResourceType !== "all" && rt !== selectedResourceType) {
        return false;
      }
      if (!searchQuery.trim()) return true;
      const haystack = JSON.stringify(entry.resource || {}).toLowerCase();
      return haystack.includes(searchQuery.trim().toLowerCase());
    });
  }, [entries, selectedResourceType, searchQuery]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#002654] dark:text-white">
              FHIR Clinical Record Explorer
            </h1>
            <Badge variant="primary">HL7 FHIR R4</Badge>
          </div>
          <p className="mt-1 text-sm text-[#434750] dark:text-[#94A3B8]">
            Consent-gated clinical records retrieved directly from
            `/v1/fhir/Patient/:id/$everything`.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => void loadPatientBundle(selectedPatientId)}
          disabled={loading || !selectedPatientId}
          className="gap-1.5"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Reload Bundle
        </Button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-300 bg-red-50 p-3 text-xs font-medium text-[#BA1A1A] dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <select
          value={selectedPatientId}
          onChange={(e) => setSelectedPatientId(e.target.value)}
          className="rounded-xl border border-[rgba(11,60,120,0.15)] bg-white px-3 py-2 text-xs font-semibold text-[#121d27] dark:border-[#1E3046] dark:bg-[#111C2A] dark:text-[#f1f5f9]"
        >
          {patientOptions.length === 0 ? (
            <option value="">No consented patients available</option>
          ) : (
            patientOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.name} ({opt.id.slice(0, 8)})
              </option>
            ))
          )}
        </select>

        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#737781]" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter FHIR resources..."
            className="pl-9"
          />
        </div>

        <select
          value={selectedResourceType}
          onChange={(e) => setSelectedResourceType(e.target.value)}
          className="rounded-xl border border-[rgba(11,60,120,0.15)] bg-white px-3 py-2 text-xs font-semibold text-[#121d27] dark:border-[#1E3046] dark:bg-[#111C2A] dark:text-[#f1f5f9]"
        >
          <option value="all">All Resource Types</option>
          <option value="Patient">Patient</option>
          <option value="Encounter">Encounter</option>
          <option value="Observation">Observation</option>
          <option value="Condition">Condition</option>
          <option value="DocumentReference">DocumentReference</option>
        </select>
      </div>

      {filteredEntries.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <FileHeart className="mb-3 h-8 w-8 text-[#00A896]" />
            <p className="text-sm font-bold text-[#002654] dark:text-white">
              {selectedPatientId
                ? "No FHIR records matched your filter"
                : "Select a consented patient to explore FHIR records"}
            </p>
            <p className="mt-1 max-w-md text-xs text-[#737781] dark:text-[#94A3B8]">
              Only live records authorized by an active patient consent grant are
              displayed here.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredEntries.map((entry, idx) => {
            const r = entry.resource || {};
            const codeDisplay =
              r.code?.text ||
              r.code?.coding?.[0]?.display ||
              r.type?.text ||
              r.description ||
              r.resourceType;
            return (
              <Card key={r.id || idx}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="tracking">{r.resourceType}</Badge>
                    <span className="text-sm font-bold text-[#002654] dark:text-white">
                      {codeDisplay}
                    </span>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setInspectEntry(entry)}
                  >
                    Inspect JSON
                  </Button>
                </CardHeader>
                <CardContent className="flex items-center justify-between text-xs text-[#737781]">
                  <span>ID: {r.id || "—"}</span>
                  <span className="inline-flex items-center gap-1 text-[#00875A]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Status: {r.status || "recorded"}
                  </span>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {inspectEntry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-2xl rounded-2xl border border-[rgba(11,60,120,0.15)] bg-white p-5 dark:border-[#1E3046] dark:bg-[#111C2A]">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#002654] dark:text-white">
                FHIR R4 Resource Payload ({inspectEntry.resource?.resourceType})
              </h3>
              <Button size="sm" variant="ghost" onClick={() => setInspectEntry(null)}>
                Close
              </Button>
            </div>
            <pre className="max-h-96 overflow-auto rounded-xl bg-slate-950 p-3 text-[11px] text-slate-100">
              {JSON.stringify(inspectEntry.resource, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}

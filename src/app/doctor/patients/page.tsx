"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Users,
  Search,
  ShieldCheck,
  FileText,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { doctorService, SharedPatientItem } from "@/features/doctor/doctor-service";
import { ApiError, getUserFacingErrorMessage } from "@/lib/api-client";

export default function DoctorPatientsPage() {
  const [patients, setPatients] = useState<SharedPatientItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const loadPatients = async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await doctorService.getSharedPatients();
      setPatients(list);
    } catch (err) {
      if (err instanceof ApiError && err.statusCode === 403) {
        setError("Access not permitted – consent missing or expired");
      } else {
        setError(
          getUserFacingErrorMessage(
            err,
            "Unable to load shared patients from clinical consent registry."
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
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof ApiError && err.statusCode === 403) {
          setError("Access not permitted – consent missing or expired");
        } else {
          setError(
            getUserFacingErrorMessage(
              err,
              "Unable to load shared patients from clinical consent registry."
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

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return patients;
    return patients.filter((p) => {
      const fullName = [p.givenName, p.familyName]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return (
        fullName.includes(q) ||
        p.patientId.toLowerCase().includes(q) ||
        p.dataTypes.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [patients, searchQuery]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#002654] dark:text-white">
              Shared Patients Roster
            </h1>
            <Badge variant="cleared">{patients.length} Linked</Badge>
          </div>
          <p className="mt-1 text-sm text-[#434750] dark:text-[#94A3B8]">
            Patients with active consent grants retrieved from{" "}
            <code className="font-mono text-xs">/v1/shared/patients</code>.
          </p>
        </div>

        <Button
          variant="outline"
          onClick={() => void loadPatients()}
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
          className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="text-base font-bold text-[#002654] dark:text-white">
              Consented Patient Access Scope
            </CardTitle>
            <div className="relative w-full sm:w-72">
              <Search className="absolute top-2.5 left-3 h-4 w-4 text-[#737781]" />
              <Input
                aria-label="Search shared patients"
                placeholder="Search by patient name or scope..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="py-12 text-center text-sm text-[#434750]">
              Loading consented patients...
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[rgba(11,60,120,0.16)] bg-[var(--surface-container-low)] py-12 text-center">
              <Users className="mb-3 h-10 w-10 text-[#006b5f] opacity-50" />
              <h3 className="text-sm font-bold text-[#002654] dark:text-white">
                No Shared Patients Found
              </h3>
              <p className="mt-1 max-w-md text-xs text-[#434750] dark:text-[#94A3B8]">
                {searchQuery
                  ? "No patients match your current search filter."
                  : "Patients who grant you consent via the HealthDastaan Mobile App will appear here with their allowed clinical scopes and expiry."}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[rgba(11,60,120,0.08)]">
              {filtered.map((p) => {
                const displayName =
                  [p.givenName, p.familyName].filter(Boolean).join(" ").trim() ||
                  p.patientReference;
                const canRead = p.accessTypes.includes("read");
                return (
                  <div
                    key={p.patientId}
                    className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-[#002654] dark:text-white">
                          {displayName}
                        </span>
                        {p.gender && (
                          <Badge variant="outline" className="text-[10px] capitalize">
                            {p.gender}
                          </Badge>
                        )}
                        {typeof p.age === "number" && (
                          <Badge variant="outline" className="text-[10px]">
                            Age {p.age}
                          </Badge>
                        )}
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
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#434750] dark:text-[#94A3B8]">
                        <ShieldCheck className="h-3.5 w-3.5 text-[#006b5f]" />
                        <span>Scopes:</span>
                        {p.dataTypes.map((scope) => (
                          <Badge key={scope} variant="primary" className="text-[10px]">
                            {scope}
                          </Badge>
                        ))}
                        <span className="ml-2 text-[11px] text-[#737781]">
                          Expires: {new Date(p.expiresAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {canRead ? (
                        <Link href={`/doctor/records?patientId=${p.patientId}`}>
                          <Button size="sm" variant="outline" className="gap-1.5 text-xs">
                            <FileText className="h-3.5 w-3.5" />
                            View Summary &amp; FHIR
                          </Button>
                        </Link>
                      ) : (
                        <Badge variant="outline" className="text-[10px]">
                          Write-Only Consent
                        </Badge>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

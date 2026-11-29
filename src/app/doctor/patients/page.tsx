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
import { doctorService, ReceivedConsentItem } from "@/features/doctor/doctor-service";
import { getUserFacingErrorMessage } from "@/lib/api-client";

interface ConsentedPatientSummary {
  patientId: string;
  name: string;
  gender: string;
  dob: string | null;
  scopes: string[];
  purposes: string[];
  latestExpiry: string;
  activeCount: number;
}

export default function DoctorPatientsPage() {
  const [consents, setConsents] = useState<ReceivedConsentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"active" | "all">("active");

  const loadConsents = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await doctorService.getReceivedConsents({
        limit: 100,
        status: statusFilter === "active" ? "active" : undefined,
      });
      setConsents(Array.isArray(res?.items) ? res.items : []);
    } catch (err) {
      setError(
        getUserFacingErrorMessage(
          err,
          "Unable to load consented patients from clinical consent registry."
        )
      );
      setConsents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    doctorService
      .getReceivedConsents({
        limit: 100,
        status: statusFilter === "active" ? "active" : undefined,
      })
      .then((res) => {
        if (!active) return;
        setError(null);
        setConsents(Array.isArray(res?.items) ? res.items : []);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          getUserFacingErrorMessage(
            err,
            "Unable to load consented patients from clinical consent registry."
          )
        );
        setConsents([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [statusFilter]);

  const patients = useMemo<ConsentedPatientSummary[]>(() => {
    const map = new Map<string, ConsentedPatientSummary>();
    for (const c of consents) {
      const fullName =
        [c.patient?.givenName, c.patient?.familyName].filter(Boolean).join(" ").trim() ||
        `Patient ${c.patientId.slice(0, 8)}`;
      const existing = map.get(c.patientId);
      if (!existing) {
        map.set(c.patientId, {
          patientId: c.patientId,
          name: fullName,
          gender: c.patient?.gender || "unknown",
          dob: c.patient?.dob || null,
          scopes: [c.dataType],
          purposes: [c.purpose],
          latestExpiry: c.periodEnd,
          activeCount: c.status === "active" ? 1 : 0,
        });
      } else {
        if (!existing.scopes.includes(c.dataType)) existing.scopes.push(c.dataType);
        if (!existing.purposes.includes(c.purpose)) existing.purposes.push(c.purpose);
        if (new Date(c.periodEnd) > new Date(existing.latestExpiry)) {
          existing.latestExpiry = c.periodEnd;
        }
        if (c.status === "active") existing.activeCount += 1;
      }
    }
    return Array.from(map.values());
  }, [consents]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return patients;
    return patients.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.patientId.toLowerCase().includes(q) ||
        p.scopes.some((s) => s.toLowerCase().includes(q))
    );
  }, [patients, searchQuery]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#002654] dark:text-white">
              Consented Patient Roster
            </h1>
            <Badge variant="cleared">{patients.length} Linked</Badge>
          </div>
          <p className="mt-1 text-sm text-[#434750] dark:text-[#94A3B8]">
            Patients who have granted explicit, unexpired clinical data consent to your
            account.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => void loadConsents()}
          disabled={loading}
          className="gap-1.5"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh Roster
        </Button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-300 bg-red-50 p-3 text-xs font-medium text-[#BA1A1A] dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-md">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#737781]" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by patient name, ID, or scope..."
            className="pl-9"
          />
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant={statusFilter === "active" ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter("active")}
          >
            Active Consents
          </Button>
          <Button
            variant={statusFilter === "all" ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter("all")}
          >
            All Consents
          </Button>
        </div>
      </div>

      {loading ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-[#737781]">
            Loading consented patients...
          </CardContent>
        </Card>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Users className="mb-3 h-8 w-8 text-[#00A896]" />
            <p className="text-sm font-bold text-[#002654] dark:text-white">
              No consented patients available
            </p>
            <p className="mt-1 max-w-md text-xs text-[#737781] dark:text-[#94A3B8]">
              Patient records remain sealed until a patient explicitly grants access via
              the HealthDastaan Consent Manager.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((p) => (
            <Card key={p.patientId} telemetryAccent="cleared">
              <CardHeader className="flex flex-row items-start justify-between pb-2">
                <div>
                  <CardTitle className="text-base font-bold text-[#002654] dark:text-white">
                    {p.name}
                  </CardTitle>
                  <p className="mt-0.5 font-mono text-[11px] text-[#737781]">
                    {p.patientId} • {p.gender}
                  </p>
                </div>
                <Badge variant={p.activeCount > 0 ? "cleared" : "secondary"}>
                  {p.activeCount > 0 ? "Consent Active" : "Inactive"}
                </Badge>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                <div className="flex flex-wrap gap-1.5">
                  {p.scopes.map((scope) => (
                    <Badge key={scope} variant="outline" className="text-[10px]">
                      {scope}
                    </Badge>
                  ))}
                </div>
                <div className="flex items-center justify-between text-[11px] text-[#737781]">
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#00875A]" />
                    Valid until {new Date(p.latestExpiry).toLocaleDateString()}
                  </span>
                  <Link
                    href={`/doctor/records?patientId=${encodeURIComponent(p.patientId)}`}
                    className="inline-flex items-center gap-1 font-bold text-[#006b5f] hover:underline dark:text-[#0ED2B0]"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    Inspect FHIR Records
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import {
  ShieldCheck,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Download,
  Clock,
  Key,
  Hash,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

interface AuditEvent {
  id: string;
  timestamp: string;
  timeAgo: string;
  actor: string;
  actorRole: string;
  patientToken: string;
  resourceRequested: string;
  purposeOfUse: "TREATMENT" | "CARE_COORDINATION" | "EMERGENCY_OVERRIDE";
  decision: "PERMITTED" | "DENIED";
  reason: string;
  hash: string;
}

export default function OrganizationAuditsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterDecision, setFilterDecision] = useState<"all" | "PERMITTED" | "DENIED">(
    "all"
  );

  const auditEvents: AuditEvent[] = [
    {
      id: "AUD-9901",
      timestamp: "2026-11-19T09:02:14Z",
      timeAgo: "12 min ago",
      actor: "Dr. Tariq Mahmood (PMDC-84910-P)",
      actorRole: "Cardiovascular Consultant",
      patientToken: "pt-anon-881a...04ef",
      resourceRequested: "Observation/vitals-stream",
      purposeOfUse: "TREATMENT",
      decision: "PERMITTED",
      reason: "Patient consent active (scope: phr.read/vitals)",
      hash: "7f8a3c...92bc",
    },
    {
      id: "AUD-9902",
      timestamp: "2026-11-19T09:15:30Z",
      timeAgo: "25 min ago",
      actor: "Dr. Zainab Fatima (PMDC-92144-P)",
      actorRole: "Lead Neuropsychiatrist",
      patientToken: "pt-anon-332b...91aa",
      resourceRequested: "Condition/gad7-screen",
      purposeOfUse: "TREATMENT",
      decision: "PERMITTED",
      reason: "Mental Health Module consent granted",
      hash: "88bc2a...1104",
    },
    {
      id: "AUD-9903",
      timestamp: "2026-11-19T08:44:02Z",
      timeAgo: "45 min ago",
      actor: "Dr. Maryam Siddiqui (STF-106)",
      actorRole: "Resident Clinician",
      patientToken: "pt-anon-902c...55dd",
      resourceRequested: "DiagnosticReport/genomic-sequencing",
      purposeOfUse: "TREATMENT",
      decision: "DENIED",
      reason: "Scope not consented: genomic records excluded by patient",
      hash: "c314ae...77ff",
    },
    {
      id: "AUD-9904",
      timestamp: "2026-11-19T08:12:51Z",
      timeAgo: "1 hr ago",
      actor: "Dr. Bilal Ahmed (PMDC-76319-P)",
      actorRole: "Senior Internist",
      patientToken: "pt-anon-551d...32aa",
      resourceRequested: "Observation/glucose-hba1c",
      purposeOfUse: "TREATMENT",
      decision: "PERMITTED",
      reason: "Longitudinal record consent verified",
      hash: "a4901f...882e",
    },
    {
      id: "AUD-9905",
      timestamp: "2026-11-19T07:30:19Z",
      timeAgo: "2 hrs ago",
      actor: "Dr. Ayesha Khan (PMDC-64012-P)",
      actorRole: "Emergency Physician",
      patientToken: "pt-anon-110f...99ee",
      resourceRequested: "AllergyIntolerance/penicillin",
      purposeOfUse: "EMERGENCY_OVERRIDE",
      decision: "PERMITTED",
      reason: "Emergency break-glass access justified for ER triage",
      hash: "ee4490...12ca",
    },
    {
      id: "AUD-9906",
      timestamp: "2026-11-19T06:18:40Z",
      timeAgo: "3 hrs ago",
      actor: "API-Client: lab-sync-pk",
      actorRole: "System Service Client",
      patientToken: "pt-anon-773a...110b",
      resourceRequested: "DiagnosticReport/pathology-r4",
      purposeOfUse: "CARE_COORDINATION",
      decision: "PERMITTED",
      reason: "Client credentials validated for lab ingress",
      hash: "fa1103...55cc",
    },
  ];

  const filteredAudits = auditEvents.filter((item) => {
    const matchesDecision = filterDecision === "all" || item.decision === filterDecision;
    const matchesSearch =
      item.actor.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.patientToken.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.resourceRequested.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.reason.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesDecision && matchesSearch;
  });

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#002654] dark:text-white">
              Cryptographic Consent & Access Audit Stream
            </h1>
            <Badge variant="cleared">Append-Only Ledger</Badge>
          </div>
          <p className="mt-1 text-sm text-[#434750] dark:text-[#94A3B8]">
            Real-time cryptographic audit trail of every patient record inspection,
            consent verification, and access evaluation.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => alert("Audit log export initiated.")}
          className="gap-1.5 text-xs font-semibold"
        >
          <Download className="h-3.5 w-3.5 text-[#00A896]" />
          <span>Export Audit Stream</span>
        </Button>
      </div>

      {/* KPI Overview */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card telemetryAccent="cleared">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-bold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
              Total Evaluated Today
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[rgba(0,135,90,0.1)] text-[#00875A] dark:text-[#10B981]">
              <Clock className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-[#002654] dark:text-white">
              1,842
            </div>
            <div className="mt-1 text-xs text-[#00875A] dark:text-[#10B981]">
              <span>Evaluated by NestJS backend</span>
            </div>
          </CardContent>
        </Card>

        <Card telemetryAccent="cleared">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-bold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
              Permitted (Consented)
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[rgba(0,168,150,0.12)] text-[#00A896] dark:text-[#0ED2B0]">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-[#002654] dark:text-white">
              1,838
            </div>
            <div className="mt-1 text-xs text-[#006b5f] dark:text-[#0ED2B0]">
              <span>99.78% granted via active consent</span>
            </div>
          </CardContent>
        </Card>

        <Card telemetryAccent="critical">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-bold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
              Blocked / Scope Excluded
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-500/10 text-[#BA1A1A]">
              <XCircle className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-[#002654] dark:text-white">
              4
            </div>
            <div className="mt-1 text-xs text-[#BA1A1A]">
              <span>Zero unauthorized access allowed</span>
            </div>
          </CardContent>
        </Card>

        <Card telemetryAccent="attention">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-bold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
              Mean Validation Latency
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#002654]/10 text-[#002654] dark:bg-white/10 dark:text-white">
              <Key className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-[#002654] dark:text-white">
              14 ms
            </div>
            <div className="mt-1 text-xs text-[#434750] dark:text-[#94A3B8]">
              <span>Cryptographic verification SLA</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[rgba(11,60,120,0.1)] bg-white p-4 sm:flex-row sm:items-center dark:border-[#1E3046] dark:bg-[#111C2A]">
        <div className="relative w-full max-w-md">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#737781]" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search audit trail by actor, patient token, or resource..."
            className="pl-9 text-xs"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-[#737781]" />
          <span className="text-xs font-semibold text-[#737781]">Decision:</span>
          <div className="inline-flex rounded-lg bg-[#f0f4f9] p-0.5 dark:bg-[#1E3046]">
            <button
              onClick={() => setFilterDecision("all")}
              className={`rounded-md px-3 py-1 text-xs font-bold transition-colors ${
                filterDecision === "all"
                  ? "bg-[#002654] text-white shadow-xs dark:bg-[#00A896]"
                  : "text-[#434750] hover:text-[#002654] dark:text-[#94A3B8] dark:hover:text-white"
              }`}
            >
              All ({auditEvents.length})
            </button>
            <button
              onClick={() => setFilterDecision("PERMITTED")}
              className={`rounded-md px-3 py-1 text-xs font-bold transition-colors ${
                filterDecision === "PERMITTED"
                  ? "bg-[#002654] text-white shadow-xs dark:bg-[#00A896]"
                  : "text-[#434750] hover:text-[#002654] dark:text-[#94A3B8] dark:hover:text-white"
              }`}
            >
              Permitted (5)
            </button>
            <button
              onClick={() => setFilterDecision("DENIED")}
              className={`rounded-md px-3 py-1 text-xs font-bold transition-colors ${
                filterDecision === "DENIED"
                  ? "bg-[#002654] text-white shadow-xs dark:bg-[#00A896]"
                  : "text-[#434750] hover:text-[#002654] dark:text-[#94A3B8] dark:hover:text-white"
              }`}
            >
              Denied (1)
            </button>
          </div>
        </div>
      </div>

      {/* Audit Stream Table */}
      <div className="shadow-clinical-1 overflow-hidden rounded-2xl border border-[rgba(11,60,120,0.1)] bg-white dark:border-[#1E3046] dark:bg-[#111C2A]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[rgba(11,60,120,0.08)] bg-[#f7f9ff] text-[11px] font-bold text-[#737781] uppercase dark:border-[#1E3046] dark:bg-[#162232] dark:text-[#94A3B8]">
              <tr>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Actor / Requester</th>
                <th className="px-4 py-3">Patient Token</th>
                <th className="px-4 py-3">FHIR Resource</th>
                <th className="px-4 py-3">Purpose</th>
                <th className="px-4 py-3">Outcome</th>
                <th className="px-4 py-3">Proof Hash</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(11,60,120,0.06)] dark:divide-[#1E3046]">
              {filteredAudits.map((item) => (
                <tr
                  key={item.id}
                  className="transition-colors hover:bg-[#f7f9ff] dark:hover:bg-[#162232]"
                >
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="font-semibold text-[#121d27] dark:text-[#f1f5f9]">
                      {item.timeAgo}
                    </span>
                    <p className="font-mono text-[10px] text-[#737781]">
                      {item.timestamp}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-bold text-[#002654] dark:text-white">
                      {item.actor}
                    </span>
                    <p className="text-[11px] text-[#737781] dark:text-[#94A3B8]">
                      {item.actorRole}
                    </p>
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px] text-[#00A896]">
                    {item.patientToken}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="outline" className="font-mono text-[10px]">
                      {item.resourceRequested}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-[11px] font-semibold text-[#434750] dark:text-[#94A3B8]">
                    {item.purposeOfUse}
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      variant={item.decision === "PERMITTED" ? "cleared" : "destructive"}
                      className="text-[10px]"
                    >
                      {item.decision === "PERMITTED" ? (
                        <span className="flex items-center gap-1">
                          <CheckCircle2 className="h-3 w-3" /> PERMITTED
                        </span>
                      ) : (
                        <span className="flex items-center gap-1">
                          <XCircle className="h-3 w-3" /> DENIED
                        </span>
                      )}
                    </Badge>
                    <p className="mt-0.5 text-[10px] text-[#737781] dark:text-[#94A3B8]">
                      {item.reason}
                    </p>
                  </td>
                  <td className="px-4 py-3 font-mono text-[10px] text-[#737781]">
                    <span className="flex items-center gap-1">
                      <Hash className="h-3 w-3 text-[#00A896]" />
                      {item.hash}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Immutable ledger guarantee notice */}
      <div className="rounded-2xl border border-[rgba(0,135,90,0.2)] bg-[rgba(0,135,90,0.04)] p-4 text-xs text-[#002e1c] dark:border-[#10B981]/30 dark:bg-[#10B981]/5 dark:text-[#d1fae5]">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#00875A] dark:text-[#10B981]" />
          <div>
            <span className="font-bold">Cryptographically Immutable Audit Log:</span>{" "}
            Every API request processed by the NestJS backend generates a tamper-evident
            audit entry chained with SHA-256 block hashing. Even hospital administrators
            cannot alter or delete access records.
          </div>
        </div>
      </div>
    </div>
  );
}

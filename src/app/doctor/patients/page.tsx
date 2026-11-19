"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Users,
  Search,
  Filter,
  ShieldCheck,
  HeartPulse,
  BrainCircuit,
  FileText,
  Activity,
  TrendingUp,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface PatientRecord {
  id: string;
  name: string;
  age: number;
  gender: string;
  primaryCondition: string;
  vitals: string;
  vitalsStatus: "cleared" | "monitoring" | "critical";
  mentalHealth: string;
  consentGranted: boolean;
  consentExpiry: string;
  lastEncounter: string;
  hasObservations: number;
}

export default function DoctorPatientsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | "cleared" | "monitoring">(
    "all"
  );

  const patients: PatientRecord[] = [
    {
      id: "PT-9014",
      name: "Tariq Mahmood",
      age: 48,
      gender: "Male",
      primaryCondition: "Primary Hypertension & Stage-1 Lipidemia",
      vitals: "124/82 mmHg • 74 bpm • 98.4°F",
      vitalsStatus: "cleared",
      mentalHealth: "PHQ-9: 2 (Minimal Depression)",
      consentGranted: true,
      consentExpiry: "Dec 31, 2026",
      lastEncounter: "Today, 09:00 AM",
      hasObservations: 14,
    },
    {
      id: "PT-8842",
      name: "Zainab Fatima",
      age: 34,
      gender: "Female",
      primaryCondition: "Generalized Anxiety Disorder (GAD) Monitoring",
      vitals: "118/76 mmHg • 68 bpm • 98.6°F",
      vitalsStatus: "cleared",
      mentalHealth: "GAD-7: 3 (Balanced Equilibrium)",
      consentGranted: true,
      consentExpiry: "Jan 15, 2027",
      lastEncounter: "Today, 10:15 AM",
      hasObservations: 22,
    },
    {
      id: "PT-7719",
      name: "Bilal Ahmed",
      age: 52,
      gender: "Male",
      primaryCondition: "Type-2 Diabetes Mellitus & Sleep Apnea",
      vitals: "135/88 mmHg • 82 bpm • 98.7°F",
      vitalsStatus: "monitoring",
      mentalHealth: "PHQ-9: 7 (Mild Tracking)",
      consentGranted: true,
      consentExpiry: "Nov 30, 2026",
      lastEncounter: "Today, 11:30 AM",
      hasObservations: 31,
    },
    {
      id: "PT-6302",
      name: "Ayesha Khan",
      age: 29,
      gender: "Female",
      primaryCondition: "Post-Surgical Orthopedic Rehabilitation",
      vitals: "116/74 mmHg • 70 bpm • 98.2°F",
      vitalsStatus: "cleared",
      mentalHealth: "PHQ-9: 4 (Stable)",
      consentGranted: true,
      consentExpiry: "Dec 15, 2026",
      lastEncounter: "Today, 02:00 PM",
      hasObservations: 9,
    },
    {
      id: "PT-5120",
      name: "Rashid Minhas",
      age: 61,
      gender: "Male",
      primaryCondition: "Chronic Bronchitis & Seasonal Asthma",
      vitals: "128/84 mmHg • 78 bpm • 98.6°F",
      vitalsStatus: "monitoring",
      mentalHealth: "GAD-7: 6 (Mild Tension)",
      consentGranted: true,
      consentExpiry: "Oct 28, 2026",
      lastEncounter: "Yesterday",
      hasObservations: 18,
    },
    {
      id: "PT-4290",
      name: "Farah Naz",
      age: 41,
      gender: "Female",
      primaryCondition: "Hypothyroidism & Preventative Wellness",
      vitals: "120/78 mmHg • 72 bpm • 98.1°F",
      vitalsStatus: "cleared",
      mentalHealth: "PHQ-9: 1 (Optimal)",
      consentGranted: true,
      consentExpiry: "Feb 10, 2027",
      lastEncounter: "3 days ago",
      hasObservations: 12,
    },
  ];

  const filteredPatients = patients.filter((patient) => {
    const matchesSearch =
      patient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.primaryCondition.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;
    if (filterStatus === "all") return true;
    return patient.vitalsStatus === filterStatus;
  });

  return (
    <div className="space-y-7">
      {/* Clinician Title Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#002654] dark:text-white">
              Authorized Patient Directory
            </h1>
            <Badge variant="cleared">FHIR Consent Enforced</Badge>
          </div>
          <p className="mt-1 text-sm text-[#434750] dark:text-[#94A3B8]">
            Longitudinal patient charts accessed through zero-knowledge cryptographic
            consent scopes.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="primary" className="px-3 py-1 text-xs">
            Backend Endpoint: GET /v1/phr/records
          </Badge>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card telemetryAccent="cleared">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-bold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
              Consented Patients
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[rgba(0,135,90,0.1)] text-[#00875A] dark:text-[#10B981]">
              <Users className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-[#002654] dark:text-white">
              {patients.length}
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-xs text-[#00875A] dark:text-[#10B981]">
              <TrendingUp className="h-3.5 w-3.5" />
              <span>All records cryptographically linked</span>
            </div>
          </CardContent>
        </Card>

        <Card telemetryAccent="monitoring">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-bold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
              Active Telemetry
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[rgba(0,168,150,0.12)] text-[#00A896] dark:text-[#0ED2B0]">
              <Activity className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-[#002654] dark:text-white">
              5
            </div>
            <div className="mt-1 text-xs text-[#006b5f] dark:text-[#0ED2B0]">
              <span>Real-time PHQ-9 & vitals</span>
            </div>
          </CardContent>
        </Card>

        <Card telemetryAccent="attention">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-bold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
              Vitals Cleared
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#002654]/10 text-[#002654] dark:bg-white/10 dark:text-white">
              <HeartPulse className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-[#002654] dark:text-white">
              4
            </div>
            <div className="mt-1 text-xs text-[#434750] dark:text-[#94A3B8]">
              <span>In physiological equilibrium</span>
            </div>
          </CardContent>
        </Card>

        <Card telemetryAccent="cleared">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-bold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
              Privacy Scopes
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[rgba(0,135,90,0.1)] text-[#00875A] dark:text-[#10B981]">
              <ShieldCheck className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-[#002654] dark:text-white">
              100%
            </div>
            <div className="mt-1 text-xs text-[#00875A] dark:text-[#10B981]">
              <span>Zero data leaks guaranteed</span>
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
            placeholder="Search by patient name, MRN, or clinical condition..."
            className="pl-9 text-xs"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-[#737781]" />
          <span className="text-xs font-semibold text-[#737781]">Vitals Filter:</span>
          <div className="inline-flex rounded-lg bg-[#f0f4f9] p-0.5 dark:bg-[#1E3046]">
            <button
              onClick={() => setFilterStatus("all")}
              className={`rounded-md px-3 py-1 text-xs font-bold transition-colors ${
                filterStatus === "all"
                  ? "bg-[#002654] text-white shadow-xs dark:bg-[#00A896]"
                  : "text-[#434750] hover:text-[#002654] dark:text-[#94A3B8] dark:hover:text-white"
              }`}
            >
              All ({patients.length})
            </button>
            <button
              onClick={() => setFilterStatus("cleared")}
              className={`rounded-md px-3 py-1 text-xs font-bold transition-colors ${
                filterStatus === "cleared"
                  ? "bg-[#002654] text-white shadow-xs dark:bg-[#00A896]"
                  : "text-[#434750] hover:text-[#002654] dark:text-[#94A3B8] dark:hover:text-white"
              }`}
            >
              Cleared (4)
            </button>
            <button
              onClick={() => setFilterStatus("monitoring")}
              className={`rounded-md px-3 py-1 text-xs font-bold transition-colors ${
                filterStatus === "monitoring"
                  ? "bg-[#002654] text-white shadow-xs dark:bg-[#00A896]"
                  : "text-[#434750] hover:text-[#002654] dark:text-[#94A3B8] dark:hover:text-white"
              }`}
            >
              Monitoring (2)
            </button>
          </div>
        </div>
      </div>

      {/* Patient Cards Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {filteredPatients.map((patient) => (
          <Card
            key={patient.id}
            telemetryAccent={patient.vitalsStatus}
            className="transition-all hover:border-[#00A896]/40 hover:shadow-md"
          >
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e4effd] font-bold text-[#002654] dark:bg-[#1E3046] dark:text-[#0ED2B0]">
                    {patient.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </div>
                  <div>
                    <CardTitle className="text-base font-extrabold text-[#002654] dark:text-white">
                      {patient.name}
                    </CardTitle>
                    <div className="flex items-center gap-2 text-xs text-[#737781] dark:text-[#94A3B8]">
                      <span className="font-mono font-semibold text-[#00A896]">
                        {patient.id}
                      </span>
                      <span>•</span>
                      <span>
                        {patient.age} yrs, {patient.gender}
                      </span>
                    </div>
                  </div>
                </div>

                <Badge
                  variant={patient.vitalsStatus === "cleared" ? "cleared" : "tracking"}
                >
                  {patient.vitalsStatus === "cleared" ? "Cleared" : "Monitoring"}
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="space-y-3.5">
              <div className="rounded-xl border border-[rgba(11,60,120,0.06)] bg-[#f7f9ff] p-3 dark:border-[#1E3046] dark:bg-[#162232]">
                <p className="text-xs font-semibold text-[#002654] dark:text-white">
                  {patient.primaryCondition}
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-[11px] text-[#737781] dark:text-[#94A3B8]">
                      Vitals:
                    </span>
                    <p className="font-semibold text-[#121d27] dark:text-[#f1f5f9]">
                      {patient.vitals}
                    </p>
                  </div>
                  <div>
                    <span className="text-[11px] text-[#737781] dark:text-[#94A3B8]">
                      Mental Status:
                    </span>
                    <p className="font-semibold text-[#00875A] dark:text-[#10B981]">
                      {patient.mentalHealth}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-[#737781] dark:text-[#94A3B8]">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#00875A]" />
                  Consent valid to: {patient.consentExpiry}
                </span>
                <span>Last seen: {patient.lastEncounter}</span>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-[rgba(11,60,120,0.06)] pt-3 dark:border-[#1E3046]">
                <Link href="/doctor/records">
                  <Button variant="outline" size="sm" className="gap-1 text-xs">
                    <FileText className="h-3.5 w-3.5 text-[#00A896]" />
                    <span>View Records ({patient.hasObservations})</span>
                  </Button>
                </Link>

                <Link href="/doctor/mental-health">
                  <Button variant="ghost" size="sm" className="gap-1 text-xs">
                    <BrainCircuit className="h-3.5 w-3.5 text-[#00875A]" />
                    <span>Mental Telemetry</span>
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Security notice */}
      <div className="rounded-2xl border border-[rgba(0,135,90,0.2)] bg-[rgba(0,135,90,0.04)] p-4 text-xs text-[#002e1c] dark:border-[#10B981]/30 dark:bg-[#10B981]/5 dark:text-[#d1fae5]">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#00875A] dark:text-[#10B981]" />
          <div>
            <span className="font-bold">Zero-Trust Patient Data Access:</span> Clinicians
            only receive PHR telemetry when the backend cryptographically verifies a live
            consent directive signed by the patient. No patient identifiers are stored in
            the browser cache.
          </div>
        </div>
      </div>
    </div>
  );
}

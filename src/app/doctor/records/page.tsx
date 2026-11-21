"use client";

import { useState } from "react";
import {
  FileHeart,
  Search,
  ShieldCheck,
  FileText,
  Activity,
  Pill,
  Stethoscope,
  Download,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

interface ClinicalRecordItem {
  id: string;
  resourceType: "DiagnosticReport" | "Observation" | "MedicationRequest" | "Condition";
  title: string;
  coding: string;
  patientId: string;
  patientName: string;
  date: string;
  issuer: string;
  status: "Final" | "Preliminary" | "Active";
  valuesSummary: string;
  sha256Hash: string;
}

export default function DoctorRecordsPage() {
  const [selectedResourceType, setSelectedResourceType] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [inspectRecord, setInspectRecord] = useState<ClinicalRecordItem | null>(null);

  const records: ClinicalRecordItem[] = [
    {
      id: "REC-FHIR-9810",
      resourceType: "DiagnosticReport",
      title: "Comprehensive Biochemical Panel & Lipid Profile",
      coding: "LOINC: 24323-8 • Complete Blood Chemistries",
      patientId: "PT-9014",
      patientName: "Tariq Mahmood",
      date: "Nov 18, 2026",
      issuer: "Central Diagnostic Pathology Lab",
      status: "Final",
      valuesSummary:
        "Total Cholesterol: 188 mg/dL • HDL: 46 mg/dL • Triglycerides: 142 mg/dL",
      sha256Hash: "8f2a...c014",
    },
    {
      id: "REC-FHIR-9811",
      resourceType: "Observation",
      title: "Longitudinal Ambulatory Vitals & Hemodynamics",
      coding: "LOINC: 85354-9 • Blood Pressure Panel",
      patientId: "PT-9014",
      patientName: "Tariq Mahmood",
      date: "Nov 19, 2026",
      issuer: "Cardiovascular Telemetry Station",
      status: "Final",
      valuesSummary: "Systolic: 124 mmHg • Diastolic: 82 mmHg • Heart Rate: 74 bpm",
      sha256Hash: "3b7e...91fa",
    },
    {
      id: "REC-FHIR-9812",
      resourceType: "Observation",
      title: "Validated PHQ-9 & GAD-7 Psychometric Telemetry",
      coding: "LOINC: 44249-1 • Depression & Anxiety Scale",
      patientId: "PT-8842",
      patientName: "Zainab Fatima",
      date: "Nov 19, 2026",
      issuer: "Mental Health Module Subnode",
      status: "Final",
      valuesSummary: "PHQ-9 Score: 2 (Minimal) • GAD-7 Score: 3 (Minimal)",
      sha256Hash: "92ec...4a88",
    },
    {
      id: "REC-FHIR-9813",
      resourceType: "MedicationRequest",
      title: "Enalapril Maleate 10mg Oral Daily Prescription",
      coding: "RxNorm: 197657 • Antihypertensive Therapy",
      patientId: "PT-9014",
      patientName: "Tariq Mahmood",
      date: "Nov 10, 2026",
      issuer: "Dr. Tariq Mahmood (Attending)",
      status: "Active",
      valuesSummary:
        "Take 1 tablet by mouth daily in the morning with water. 30-day supply.",
      sha256Hash: "11bd...88f1",
    },
    {
      id: "REC-FHIR-9814",
      resourceType: "DiagnosticReport",
      title: "Glycated Hemoglobin (HbA1c) Glycemic Evaluation",
      coding: "LOINC: 4548-4 • Hemoglobin A1c / Total Hgb",
      patientId: "PT-7719",
      patientName: "Bilal Ahmed",
      date: "Nov 16, 2026",
      issuer: "Metabolic Research Laboratories",
      status: "Final",
      valuesSummary: "HbA1c: 6.8% (Target < 7.0%) • Estimated Average Glucose: 148 mg/dL",
      sha256Hash: "77ac...4e31",
    },
    {
      id: "REC-FHIR-9815",
      resourceType: "Condition",
      title: "Primary Essential Hypertension (Clinical Diagnosis)",
      coding: "SNOMED-CT: 38341003 • Essential Hypertension",
      patientId: "PT-9014",
      patientName: "Tariq Mahmood",
      date: "Oct 12, 2026",
      issuer: "Cardiovascular Telemetry Station",
      status: "Active",
      valuesSummary:
        "Clinical verification verified by longitudinal ambulatory recording.",
      sha256Hash: "59ef...23c7",
    },
  ];

  const filteredRecords = records.filter((record) => {
    const matchesFilter =
      selectedResourceType === "all" || record.resourceType === selectedResourceType;
    const matchesSearch =
      record.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      record.coding.toLowerCase().includes(searchQuery.toLowerCase()) ||
      record.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      record.patientId.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  const getResourceTypeColor = (type: ClinicalRecordItem["resourceType"]) => {
    switch (type) {
      case "DiagnosticReport":
        return "text-[#00A896] bg-[#00A896]/10";
      case "Observation":
        return "text-[#00875A] bg-[#00875A]/10";
      case "MedicationRequest":
        return "text-[#002654] bg-[#002654]/10 dark:text-[#abc7fe] dark:bg-[#abc7fe]/10";
      case "Condition":
        return "text-[#b25e00] bg-[#fff2e0] dark:text-[#ffb74d] dark:bg-[#ffb74d]/10";
    }
  };

  return (
    <div className="space-y-7">
      {/* Clinician Title Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#002654] dark:text-white">
              Authorized Longitudinal Health Records
            </h1>
            <Badge variant="cleared">HL7 FHIR R4 Ready</Badge>
          </div>
          <p className="mt-1 text-sm text-[#434750] dark:text-[#94A3B8]">
            Encrypted clinical observations, diagnostic reports, and medication histories
            retrieved via consent tokens.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="primary" className="px-3 py-1 text-xs">
            Consented Medical Records
          </Badge>
        </div>
      </div>

      {/* KPI Overview */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card telemetryAccent="cleared">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-bold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
              Total Records
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[rgba(0,135,90,0.1)] text-[#00875A] dark:text-[#10B981]">
              <FileHeart className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-[#002654] dark:text-white">
              {records.length}
            </div>
            <div className="mt-1 text-xs text-[#00875A] dark:text-[#10B981]">
              <span>Cryptographically verified</span>
            </div>
          </CardContent>
        </Card>

        <Card telemetryAccent="monitoring">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-bold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
              Diagnostic Reports
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[rgba(0,168,150,0.12)] text-[#00A896] dark:text-[#0ED2B0]">
              <FileText className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-[#002654] dark:text-white">
              2
            </div>
            <div className="mt-1 text-xs text-[#006b5f] dark:text-[#0ED2B0]">
              <span>Pathology & Lab panels</span>
            </div>
          </CardContent>
        </Card>

        <Card telemetryAccent="attention">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-bold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
              Observations
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#002654]/10 text-[#002654] dark:bg-white/10 dark:text-white">
              <Activity className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-[#002654] dark:text-white">
              2
            </div>
            <div className="mt-1 text-xs text-[#434750] dark:text-[#94A3B8]">
              <span>Vitals & Mental Telemetry</span>
            </div>
          </CardContent>
        </Card>

        <Card telemetryAccent="cleared">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-bold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
              Medications & Diagnoses
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[rgba(0,135,90,0.1)] text-[#00875A] dark:text-[#10B981]">
              <Pill className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-[#002654] dark:text-white">
              2
            </div>
            <div className="mt-1 text-xs text-[#00875A] dark:text-[#10B981]">
              <span>Active clinical orders</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="space-y-3 rounded-2xl border border-[rgba(11,60,120,0.1)] bg-white p-4 dark:border-[#1E3046] dark:bg-[#111C2A]">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="relative w-full max-w-md">
            <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#737781]" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search records by title, LOINC code, or patient ID..."
              className="pl-9 text-xs"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <button
              onClick={() => setSelectedResourceType("all")}
              className={`rounded-lg px-3 py-1.5 font-bold transition-colors ${
                selectedResourceType === "all"
                  ? "bg-[#002654] text-white shadow-xs dark:bg-[#00A896]"
                  : "bg-[#f0f4f9] text-[#434750] hover:text-[#002654] dark:bg-[#1E3046] dark:text-[#94A3B8]"
              }`}
            >
              All Types
            </button>
            <button
              onClick={() => setSelectedResourceType("DiagnosticReport")}
              className={`rounded-lg px-3 py-1.5 font-bold transition-colors ${
                selectedResourceType === "DiagnosticReport"
                  ? "bg-[#002654] text-white shadow-xs dark:bg-[#00A896]"
                  : "bg-[#f0f4f9] text-[#434750] hover:text-[#002654] dark:bg-[#1E3046] dark:text-[#94A3B8]"
              }`}
            >
              DiagnosticReport
            </button>
            <button
              onClick={() => setSelectedResourceType("Observation")}
              className={`rounded-lg px-3 py-1.5 font-bold transition-colors ${
                selectedResourceType === "Observation"
                  ? "bg-[#002654] text-white shadow-xs dark:bg-[#00A896]"
                  : "bg-[#f0f4f9] text-[#434750] hover:text-[#002654] dark:bg-[#1E3046] dark:text-[#94A3B8]"
              }`}
            >
              Observation
            </button>
            <button
              onClick={() => setSelectedResourceType("MedicationRequest")}
              className={`rounded-lg px-3 py-1.5 font-bold transition-colors ${
                selectedResourceType === "MedicationRequest"
                  ? "bg-[#002654] text-white shadow-xs dark:bg-[#00A896]"
                  : "bg-[#f0f4f9] text-[#434750] hover:text-[#002654] dark:bg-[#1E3046] dark:text-[#94A3B8]"
              }`}
            >
              MedicationRequest
            </button>
            <button
              onClick={() => setSelectedResourceType("Condition")}
              className={`rounded-lg px-3 py-1.5 font-bold transition-colors ${
                selectedResourceType === "Condition"
                  ? "bg-[#002654] text-white shadow-xs dark:bg-[#00A896]"
                  : "bg-[#f0f4f9] text-[#434750] hover:text-[#002654] dark:bg-[#1E3046] dark:text-[#94A3B8]"
              }`}
            >
              Condition
            </button>
          </div>
        </div>
      </div>

      {/* Record Items */}
      <div className="space-y-4">
        {filteredRecords.map((record) => (
          <Card
            key={record.id}
            telemetryAccent={
              record.resourceType === "Observation" ? "cleared" : "monitoring"
            }
            className="transition-all hover:border-[#00A896]/40 hover:shadow-md"
          >
            <CardContent className="p-5">
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                {/* Left Section: Details */}
                <div className="flex items-start gap-4">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl font-bold ${getResourceTypeColor(
                      record.resourceType
                    )}`}
                  >
                    {record.resourceType === "DiagnosticReport" && (
                      <FileText className="h-5 w-5" />
                    )}
                    {record.resourceType === "Observation" && (
                      <Activity className="h-5 w-5" />
                    )}
                    {record.resourceType === "MedicationRequest" && (
                      <Pill className="h-5 w-5" />
                    )}
                    {record.resourceType === "Condition" && (
                      <Stethoscope className="h-5 w-5" />
                    )}
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-extrabold text-[#002654] dark:text-white">
                        {record.title}
                      </span>
                      <Badge variant="outline" className="font-mono text-[10px]">
                        {record.resourceType}
                      </Badge>
                      <Badge variant="cleared" className="text-[10px]">
                        <ShieldCheck className="h-3 w-3" /> {record.status}
                      </Badge>
                    </div>

                    <p className="mt-1 text-xs font-semibold text-[#00A896]">
                      {record.coding}
                    </p>

                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#737781] dark:text-[#94A3B8]">
                      <span className="font-semibold text-[#121d27] dark:text-[#f1f5f9]">
                        Patient: {record.patientName} ({record.patientId})
                      </span>
                      <span>•</span>
                      <span>Issuer: {record.issuer}</span>
                      <span>•</span>
                      <span>Recorded: {record.date}</span>
                    </div>

                    <div className="mt-2 rounded-lg bg-[#f7f9ff] p-2.5 font-mono text-xs text-[#121d27] dark:bg-[#162232] dark:text-[#f1f5f9]">
                      <span className="font-bold text-[#002654] dark:text-white">
                        Clinical Values:
                      </span>{" "}
                      {record.valuesSummary}
                    </div>
                  </div>
                </div>

                {/* Right Section: Actions */}
                <div className="flex flex-wrap items-center gap-2 lg:self-center">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setInspectRecord(record)}
                    className="gap-1.5 text-xs font-semibold"
                  >
                    <FileText className="h-3.5 w-3.5 text-[#00A896]" />
                    <span>View Record Summary</span>
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="gap-1 text-xs font-semibold"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Export</span>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Clinical Record Details Modal */}
      {inspectRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="shadow-clinical-3 w-full max-w-xl rounded-3xl border border-[rgba(11,60,120,0.15)] bg-white p-6 dark:border-[#1E3046] dark:bg-[#111C2A]">
            <div className="flex items-center justify-between border-b border-[rgba(11,60,120,0.08)] pb-3 dark:border-[#1E3046]">
              <div>
                <h3 className="text-base font-extrabold text-[#002654] dark:text-white">
                  Clinical Record Overview
                </h3>
                <p className="text-xs text-[#737781] dark:text-[#94A3B8]">
                  Record Reference: {inspectRecord.id}
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setInspectRecord(null)}
                className="font-bold"
              >
                Close
              </Button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div className="rounded-xl bg-[#f7f9ff] p-3.5 dark:bg-[#162232]">
                <p className="font-extrabold text-[#002654] dark:text-white">
                  {inspectRecord.title}
                </p>
                <p className="mt-0.5 text-[#00A896]">{inspectRecord.coding}</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-[rgba(11,60,120,0.06)] p-3 dark:border-[#1E3046]">
                  <span className="text-[11px] text-[#737781]">Patient:</span>
                  <p className="font-bold text-[#121d27] dark:text-[#f1f5f9]">
                    {inspectRecord.patientName} ({inspectRecord.patientId})
                  </p>
                </div>
                <div className="rounded-xl border border-[rgba(11,60,120,0.06)] p-3 dark:border-[#1E3046]">
                  <span className="text-[11px] text-[#737781]">Issuing Facility:</span>
                  <p className="font-bold text-[#121d27] dark:text-[#f1f5f9]">
                    {inspectRecord.issuer}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-[rgba(11,60,120,0.06)] p-3.5 dark:border-[#1E3046]">
                <span className="text-[11px] font-bold text-[#002654] dark:text-white">
                  Recorded Clinical Findings:
                </span>
                <p className="mt-1 font-semibold text-[#121d27] dark:text-[#f1f5f9]">
                  {inspectRecord.valuesSummary}
                </p>
              </div>

              <div className="flex items-center justify-between text-[11px] text-[#737781]">
                <span>Recorded on: {inspectRecord.date}</span>
                <Badge variant="cleared">Status: {inspectRecord.status}</Badge>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <Button
                onClick={() => setInspectRecord(null)}
                size="sm"
                className="font-bold"
              >
                Done
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

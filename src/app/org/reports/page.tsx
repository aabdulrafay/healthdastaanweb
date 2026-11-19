"use client";

import { useState } from "react";
import {
  Download,
  ShieldCheck,
  TrendingUp,
  Activity,
  GitFork,
  BrainCircuit,
  CheckCircle2,
  FileCheck2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function OrganizationReportsPage() {
  const [downloading, setDownloading] = useState<string | null>(null);

  const handleExport = (type: string) => {
    setDownloading(type);
    setTimeout(() => {
      setDownloading(null);
      alert(`${type} report downloaded successfully.`);
    }, 1200);
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#002654] dark:text-white">
              Facility Clinical Telemetry & Interoperability Reports
            </h1>
            <Badge variant="cleared">PHC Standard 4.2 Compliant</Badge>
          </div>
          <p className="mt-1 text-sm text-[#434750] dark:text-[#94A3B8]">
            Monthly clinical exchange metrics, FHIR federation audits, and consent
            lifecycle telemetry.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleExport("Audit CSV")}
            disabled={downloading === "Audit CSV"}
            className="gap-1.5 text-xs font-semibold"
          >
            <Download className="h-3.5 w-3.5 text-[#00A896]" />
            <span>
              {downloading === "Audit CSV" ? "Exporting..." : "Export Audit CSV"}
            </span>
          </Button>

          <Button
            size="sm"
            onClick={() => handleExport("PHC Regulatory PDF")}
            disabled={downloading === "PHC Regulatory PDF"}
            className="gap-1.5 text-xs font-semibold shadow-xs"
          >
            <FileCheck2 className="h-3.5 w-3.5" />
            <span>
              {downloading === "PHC Regulatory PDF"
                ? "Generating..."
                : "Export PHC Compliance PDF"}
            </span>
          </Button>
        </div>
      </div>

      {/* KPI Overview */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card telemetryAccent="cleared">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-bold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
              Exchanged Resources
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[rgba(0,135,90,0.1)] text-[#00875A] dark:text-[#10B981]">
              <Activity className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-[#002654] dark:text-white">
              27,480
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-xs text-[#00875A] dark:text-[#10B981]">
              <TrendingUp className="h-3.5 w-3.5" />
              <span>+14.2% from previous month</span>
            </div>
          </CardContent>
        </Card>

        <Card telemetryAccent="monitoring">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-bold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
              Consent Authorizations
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[rgba(0,168,150,0.12)] text-[#00A896] dark:text-[#0ED2B0]">
              <ShieldCheck className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-[#002654] dark:text-white">
              98.4%
            </div>
            <div className="mt-1 text-xs text-[#006b5f] dark:text-[#0ED2B0]">
              <span>Active patient consent rate</span>
            </div>
          </CardContent>
        </Card>

        <Card telemetryAccent="attention">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-bold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
              Federation Queries
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#002654]/10 text-[#002654] dark:bg-white/10 dark:text-white">
              <GitFork className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-[#002654] dark:text-white">
              9,120
            </div>
            <div className="mt-1 text-xs text-[#434750] dark:text-[#94A3B8]">
              <span>Cross-hospital interoperability queries</span>
            </div>
          </CardContent>
        </Card>

        <Card telemetryAccent="cleared">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-bold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
              Mental Health Coverage
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[rgba(0,135,90,0.1)] text-[#00875A] dark:text-[#10B981]">
              <BrainCircuit className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-[#002654] dark:text-white">
              86.5%
            </div>
            <div className="mt-1 text-xs text-[#00875A] dark:text-[#10B981]">
              <span>PHQ-9 & GAD-7 completion rate</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Breakdown Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Department Volume Share */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-bold text-[#002654] dark:text-white">
              Clinical Department Exchange Volume
            </CardTitle>
            <CardDescription className="text-xs">
              FHIR R4 resource exchange traffic distributed across hospital service lines.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-[#002654] dark:text-white">
                  Cardiovascular Sciences
                </span>
                <span className="text-[#00A896]">9,340 resources (34%)</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#f0f4f9] dark:bg-[#1E3046]">
                <div
                  className="h-full rounded-full bg-[#00A896]"
                  style={{ width: "34%" }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-[#002654] dark:text-white">
                  Psychiatry & Mental Health
                </span>
                <span className="text-[#00875A]">7,694 resources (28%)</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#f0f4f9] dark:bg-[#1E3046]">
                <div
                  className="h-full rounded-full bg-[#00875A]"
                  style={{ width: "28%" }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-[#002654] dark:text-white">
                  Pathology & Diagnostic Labs
                </span>
                <span className="text-[#002654] dark:text-[#abc7fe]">
                  6,045 resources (22%)
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#f0f4f9] dark:bg-[#1E3046]">
                <div
                  className="h-full rounded-full bg-[#002654] dark:bg-[#abc7fe]"
                  style={{ width: "22%" }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-[#002654] dark:text-white">
                  Emergency & General Care
                </span>
                <span className="text-[#737781] dark:text-[#94A3B8]">
                  4,401 resources (16%)
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#f0f4f9] dark:bg-[#1E3046]">
                <div
                  className="h-full rounded-full bg-[#737781]"
                  style={{ width: "16%" }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Consent Lifecycle Audit */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-bold text-[#002654] dark:text-white">
              Consent Lifecycle & Revocation Audits
            </CardTitle>
            <CardDescription className="text-xs">
              Zero-knowledge patient directives logged cryptographically in real time.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3.5">
            <div className="flex items-center justify-between rounded-xl border border-[rgba(11,60,120,0.06)] bg-[#f7f9ff] p-3 text-xs dark:border-[#1E3046] dark:bg-[#162232]">
              <div>
                <p className="font-bold text-[#002654] dark:text-white">
                  Consents Granted
                </p>
                <p className="text-[11px] text-[#737781] dark:text-[#94A3B8]">
                  Digital patient signatures authorized via mobile app
                </p>
              </div>
              <span className="text-sm font-extrabold text-[#00875A] dark:text-[#10B981]">
                2,410
              </span>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[rgba(11,60,120,0.06)] bg-[#f7f9ff] p-3 text-xs dark:border-[#1E3046] dark:bg-[#162232]">
              <div>
                <p className="font-bold text-[#002654] dark:text-white">
                  Consents Renewed
                </p>
                <p className="text-[11px] text-[#737781] dark:text-[#94A3B8]">
                  Annual clinical access extended by patient
                </p>
              </div>
              <span className="text-sm font-extrabold text-[#00A896]">580</span>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[rgba(11,60,120,0.06)] bg-[#f7f9ff] p-3 text-xs dark:border-[#1E3046] dark:bg-[#162232]">
              <div>
                <p className="font-bold text-[#002654] dark:text-white">
                  Patient Revocations Honored
                </p>
                <p className="text-[11px] text-[#737781] dark:text-[#94A3B8]">
                  Instant cryptographic token revocation (&lt; 60ms latency)
                </p>
              </div>
              <span className="text-sm font-extrabold text-[#BA1A1A]">4</span>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[rgba(11,60,120,0.06)] bg-[#f7f9ff] p-3 text-xs dark:border-[#1E3046] dark:bg-[#162232]">
              <div>
                <p className="font-bold text-[#002654] dark:text-white">
                  Natural Expirations
                </p>
                <p className="text-[11px] text-[#737781] dark:text-[#94A3B8]">
                  Time-bounded consultation window elapsed
                </p>
              </div>
              <span className="text-sm font-extrabold text-[#737781]">12</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Regulatory Accreditation Notice */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-bold text-[#002654] dark:text-white">
            Health Information Regulatory Alignment
          </CardTitle>
          <CardDescription className="text-xs">
            Certifications maintained by HealthDastaan Interoperability Gateway.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
          <div className="flex items-start gap-2.5 rounded-xl border border-[rgba(0,135,90,0.2)] bg-[rgba(0,135,90,0.04)] p-3">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00875A]" />
            <div>
              <p className="font-bold text-[#002654] dark:text-white">PHC Standard 4.2</p>
              <p className="text-[11px] text-[#737781] dark:text-[#94A3B8]">
                Hospital Electronic Health Record governance verified.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-[rgba(0,168,150,0.2)] bg-[rgba(0,168,150,0.04)] p-3">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00A896]" />
            <div>
              <p className="font-bold text-[#002654] dark:text-white">
                HL7 FHIR R4 Validator
              </p>
              <p className="text-[11px] text-[#737781] dark:text-[#94A3B8]">
                100% schema compliance across Observation & DiagnosticReport.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-[rgba(11,60,120,0.1)] bg-[rgba(11,60,120,0.02)] p-3">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#002654] dark:text-[#abc7fe]" />
            <div>
              <p className="font-bold text-[#002654] dark:text-white">
                Zero-Knowledge Storage
              </p>
              <p className="text-[11px] text-[#737781] dark:text-[#94A3B8]">
                AES-256-GCM encrypted telemetry at rest and TLS 1.3 in transit.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

import {
  BrainCircuit,
  ShieldCheck,
  Activity,
  HeartPulse,
  TrendingUp,
  Lock,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

export default function DoctorMentalHealthPage() {
  const assessmentRoster = [
    {
      id: "PT-9014",
      name: "Tariq Mahmood",
      screening: "PHQ-9 Depression Index",
      score: "2 / 27",
      status: "cleared" as const,
      statusLabel: "Minimal / Stable",
      equilibrium: "94%",
      lastAssessed: "Nov 18, 2026",
      consentToken: "cst_verified_9014",
    },
    {
      id: "PT-8842",
      name: "Zainab Fatima",
      screening: "GAD-7 Anxiety Scale",
      score: "3 / 21",
      status: "cleared" as const,
      statusLabel: "Normal Range",
      equilibrium: "91%",
      lastAssessed: "Nov 17, 2026",
      consentToken: "cst_verified_8842",
    },
    {
      id: "PT-7719",
      name: "Bilal Ahmed",
      screening: "PHQ-9 Depression Index",
      score: "7 / 27",
      status: "monitoring" as const,
      statusLabel: "Mild Tracking",
      equilibrium: "79%",
      lastAssessed: "Nov 15, 2026",
      consentToken: "cst_verified_7719",
    },
  ];

  return (
    <div className="space-y-7">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold tracking-wider text-[#006b5f] uppercase dark:text-[#0ED2B0]">
              Clinical Module
            </span>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <Badge variant="cleared" className="text-[10px]">
              Consent-Governed
            </Badge>
          </div>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#002654] sm:text-3xl dark:text-white">
            Mental Health &amp; Cognitive Telemetry
          </h1>
          <p className="mt-1 text-xs text-[#737781] dark:text-[#94A3B8]">
            Standardized clinical assessments (PHQ-9, GAD-7) and longitudinal equilibrium
            tracking.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="primary" className="gap-1.5 py-1 text-xs">
            <Lock className="h-3 w-3 text-[#00A896]" />
            <span>Zero-Knowledge Assessment Vault</span>
          </Badge>
        </div>
      </div>

      {/* KPI Telemetry Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card telemetryAccent="cleared">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
              Mean Equilibrium
            </CardTitle>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[rgba(0,135,90,0.12)] text-[#00875A] dark:bg-[rgba(16,185,129,0.15)] dark:text-[#10B981]">
              <BrainCircuit className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-extrabold text-[#002654] dark:text-white">
              88.0%
            </div>
            <p className="mt-1 flex items-center gap-1 text-xs text-[#00875A] dark:text-[#10B981]">
              <TrendingUp className="h-3.5 w-3.5" />
              <span>+3.2% stable baseline</span>
            </p>
          </CardContent>
        </Card>

        <Card telemetryAccent="monitoring">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
              PHQ-9 Active Panels
            </CardTitle>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[rgba(0,168,150,0.12)] text-[#00A896] dark:bg-[rgba(14,210,176,0.15)] dark:text-[#0ED2B0]">
              <Activity className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-extrabold text-[#002654] dark:text-white">
              28 Patients
            </div>
            <p className="mt-1 text-xs text-[#737781] dark:text-[#94A3B8]">
              Consent verified for longitudinal follow-up
            </p>
          </CardContent>
        </Card>

        <Card telemetryAccent="attention">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
              GAD-7 Evaluations
            </CardTitle>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[rgba(11,60,120,0.1)] text-[#002654] dark:bg-[#1f3d6b] dark:text-[#abc7fe]">
              <HeartPulse className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-extrabold text-[#002654] dark:text-white">
              19 Patients
            </div>
            <p className="mt-1 text-xs text-[#737781] dark:text-[#94A3B8]">
              Bi-weekly anxiety tracking schedule
            </p>
          </CardContent>
        </Card>

        <Card telemetryAccent="cleared">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
              Crisis Triggers
            </CardTitle>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[rgba(0,135,90,0.12)] text-[#00875A] dark:bg-[rgba(16,185,129,0.15)] dark:text-[#10B981]">
              <ShieldCheck className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-extrabold text-[#00875A] dark:text-[#10B981]">
              0 Active
            </div>
            <p className="mt-1 text-xs text-[#737781] dark:text-[#94A3B8]">
              All patient vitals within cleared boundaries
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Consented Patient Assessments Stream */}
      <Card>
        <CardHeader>
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <CardTitle className="text-lg">Recent Psychological Assessments</CardTitle>
              <CardDescription className="text-xs">
                Normalized telemetry scores provided by the backend AI and verified
                consent contracts.
              </CardDescription>
            </div>
            <Badge variant="cleared" className="w-fit text-[11px]">
              Live Consented Roster
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 tracking-wider text-[#737781] uppercase dark:border-slate-800 dark:text-[#94A3B8]">
                <tr>
                  <th className="pb-3 font-bold">Patient &amp; ID</th>
                  <th className="pb-3 font-bold">Scale / Instrument</th>
                  <th className="pb-3 font-bold">Raw Score</th>
                  <th className="pb-3 font-bold">Clinical Severity</th>
                  <th className="pb-3 font-bold">Equilibrium Index</th>
                  <th className="pb-3 font-bold">Assessed On</th>
                  <th className="pb-3 text-end font-bold">Consent Contract</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {assessmentRoster.map((item) => (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-slate-50/60 dark:hover:bg-[#162436]/40"
                  >
                    <td className="py-3.5 font-bold text-[#002654] dark:text-white">
                      <div>{item.name}</div>
                      <span className="font-mono text-[10px] text-[#737781] dark:text-[#94A3B8]">
                        {item.id}
                      </span>
                    </td>
                    <td className="py-3.5 font-semibold text-[#434750] dark:text-[#CBD5E1]">
                      {item.screening}
                    </td>
                    <td className="py-3.5 font-mono font-bold text-[#002654] dark:text-white">
                      {item.score}
                    </td>
                    <td className="py-3.5">
                      <Badge
                        variant={item.status === "cleared" ? "cleared" : "tracking"}
                        className="text-[10px]"
                      >
                        {item.statusLabel}
                      </Badge>
                    </td>
                    <td className="py-3.5 font-bold text-[#00875A] dark:text-[#10B981]">
                      {item.equilibrium}
                    </td>
                    <td className="py-3.5 text-[#737781] dark:text-[#94A3B8]">
                      {item.lastAssessed}
                    </td>
                    <td className="py-3.5 text-end font-mono text-[10px] text-[#00A896]">
                      {item.consentToken}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Privacy Notice Card */}
      <div className="rounded-2xl border border-[rgba(11,60,120,0.1)] bg-[#edf4ff]/50 p-5 text-xs text-[#434750] dark:border-[#1E3046] dark:bg-[#162436]/50 dark:text-[#CBD5E1]">
        <div className="flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 shrink-0 text-[#00875A] dark:text-[#10B981]" />
          <div>
            <span className="font-bold text-[#002654] dark:text-white">
              Confidentiality &amp; Cryptographic Consent Model:
            </span>{" "}
            Mental health assessments and cognitive equilibrium indicators are stored
            under zero-knowledge encryption. Patient notes and raw telemetry are only
            accessible by authorized practitioners who hold an active, cryptographic
            consent grant signed by the patient.
          </div>
        </div>
      </div>
    </div>
  );
}

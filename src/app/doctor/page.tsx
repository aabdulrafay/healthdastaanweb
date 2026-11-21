import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Stethoscope,
  BrainCircuit,
  HeartPulse,
  ShieldCheck,
  FileCheck2,
  Clock,
  ArrowUpRight,
  TrendingUp,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function DoctorDashboardPage() {
  // Empty active patient state aligned with DEC-023: Honest API Surface Coverage
  const activePatients: Array<{
    id: string;
    name: string;
    age: number;
    vitals: string;
    vitalsStatus: "cleared" | "monitoring";
    mentalHealth: string;
    lastSeen: string;
  }> = [];

  return (
    <div className="space-y-7">
      {/* Clinician Title Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#002654] dark:text-white">
              Clinician Dashboard
            </h1>
            <Badge variant="cleared">Clinical Workspace Active</Badge>
          </div>
          <p className="mt-1 text-sm text-[#434750] dark:text-[#94A3B8]">
            Personal health records with integrated wellbeing insights and verified
            patient consent.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Badge variant="primary" className="px-3 py-1 text-xs">
            Care Station Ready
          </Badge>
        </div>
      </div>

      {/* Top Clinical Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card telemetryAccent="cleared">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-bold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
              Assigned Patients
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[rgba(0,135,90,0.1)] text-[#00875A] dark:text-[#10B981]">
              <Stethoscope className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-[#002654] dark:text-white">
              0
            </div>
            <div className="mt-1.5 flex items-center gap-1.5 text-xs text-[#00875A] dark:text-[#10B981]">
              <TrendingUp className="h-3.5 w-3.5" />
              <span>Awaiting patient consent linkage</span>
            </div>
          </CardContent>
        </Card>

        <Card telemetryAccent="cleared">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-bold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
              Active Consents
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[rgba(0,135,90,0.1)] text-[#00875A] dark:text-[#10B981]">
              <ShieldCheck className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-[#002654] dark:text-white">
              0
            </div>
            <div className="mt-1.5 flex items-center gap-1.5 text-xs text-[#00875A] dark:text-[#10B981]">
              <FileCheck2 className="h-3.5 w-3.5" />
              <span>Patient consent verified</span>
            </div>
          </CardContent>
        </Card>

        <Card telemetryAccent="monitoring">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-bold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
              Mental Health Queue
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[rgba(0,168,150,0.12)] text-[#00A896] dark:text-[#0ED2B0]">
              <BrainCircuit className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-[#002654] dark:text-white">
              0
            </div>
            <div className="mt-1.5 flex items-center gap-1.5 text-xs text-[#006b5f] dark:text-[#0ED2B0]">
              <span>No pending evaluations</span>
            </div>
          </CardContent>
        </Card>

        <Card telemetryAccent="cleared">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-bold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
              Critical Anomalies
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[rgba(0,135,90,0.1)] text-[#00875A] dark:text-[#10B981]">
              <HeartPulse className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-[#002654] dark:text-white">
              0
            </div>
            <div className="mt-1.5 flex items-center gap-1.5 text-xs text-[#00875A] dark:text-[#10B981]">
              <span>Nominal clinical state</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Patient Telemetry Rosters */}
      <Card>
        <CardHeader className="border-b border-[rgba(11,60,120,0.08)] dark:border-[#1E3046]">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <CardTitle className="text-lg">
                Recent Consented Patient Consultations
              </CardTitle>
              <CardDescription>
                Longitudinal health trends and recent clinical vitals for active patients.
              </CardDescription>
            </div>
            <Badge variant="cleared">Consent Enforced</Badge>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {activePatients.length > 0 ? (
            <div className="divide-y divide-[rgba(11,60,120,0.06)] dark:divide-[#1E3046]">
              {activePatients.map((patient) => (
                <div
                  key={patient.id}
                  className="flex flex-col justify-between gap-4 p-5 transition-colors hover:bg-[#f7f9ff] sm:flex-row sm:items-center dark:hover:bg-[#162436]/50"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf4ff] font-bold text-[#002654] dark:bg-[#1f3d6b] dark:text-[#abc7fe]">
                      {patient.name.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[#002654] dark:text-white">
                          {patient.name}
                        </span>
                        <span className="font-mono text-xs text-[#737781] dark:text-[#94A3B8]">
                          ({patient.id})
                        </span>
                        <Badge
                          variant={
                            patient.vitalsStatus === "cleared" ? "cleared" : "tracking"
                          }
                        >
                          {patient.vitalsStatus === "cleared" ? "Stable" : "Monitoring"}
                        </Badge>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[#434750] dark:text-[#CBD5E1]">
                        <span>Age: {patient.age}</span>
                        <span>•</span>
                        <span className="font-semibold text-[#002654] dark:text-white">
                          {patient.vitals}
                        </span>
                        <span>•</span>
                        <span className="text-[#00875A] dark:text-[#10B981]">
                          {patient.mentalHealth}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-end text-xs text-[#737781] dark:text-[#94A3B8]">
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        <span>{patient.lastSeen}</span>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" className="gap-1.5 text-xs">
                      <span>Clinical Chart</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center p-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[rgba(0,135,90,0.1)] text-[#00875A] dark:bg-[rgba(16,185,129,0.15)] dark:text-[#10B981]">
                <Stethoscope className="h-7 w-7" />
              </div>
              <h3 className="mt-4 text-base font-bold text-[#002654] dark:text-white">
                No Active Patient Consultations
              </h3>
              <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#434750] dark:text-[#94A3B8]">
                Patient clinical records, longitudinal vital signs, and mental health
                telemetry will populate here in real-time as patients grant consent
                through the HealthDastaan connected care network.
              </p>
              <div className="mt-6 flex items-center gap-3">
                <Link href="/doctor/patients">
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1.5 text-xs font-semibold"
                  >
                    <Users className="h-3.5 w-3.5" />
                    <span>View Patient Directory</span>
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

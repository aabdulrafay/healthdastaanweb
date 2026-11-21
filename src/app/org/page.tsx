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
  Building2,
  Users2,
  GitFork,
  ShieldCheck,
  Server,
  ArrowUpRight,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function OrgDashboardPage() {
  // Empty interoperability nodes state aligned with DEC-023: Honest API Surface Coverage
  const fhirNodes: Array<{
    id: string;
    name: string;
    endpoint: string;
    status: string;
    recordsSynced: string;
    compliance: string;
  }> = [];

  return (
    <div className="space-y-7">
      {/* Title Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#002654] dark:text-white">
              Healthcare Organization Administration
            </h1>
            <Badge variant="tracking">Hospital Admin Active</Badge>
          </div>
          <p className="mt-1 text-sm text-[#434750] dark:text-[#94A3B8]">
            Manage clinical departments, staff credentials, and connected care channels
            across your facility.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Badge variant="primary" className="px-3 py-1 text-xs">
            Healthcare Facility Active
          </Badge>
        </div>
      </div>

      {/* Metric Cards with 4px left-hand vertical accent bars */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card telemetryAccent="monitoring">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-bold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
              Affiliated Clinicians
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[rgba(0,168,150,0.12)] text-[#00A896] dark:text-[#0ED2B0]">
              <Users2 className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-[#002654] dark:text-white">
              0
            </div>
            <div className="mt-1.5 text-xs text-[#006b5f] dark:text-[#0ED2B0]">
              <span>No affiliated staff registered yet</span>
            </div>
          </CardContent>
        </Card>

        <Card telemetryAccent="cleared">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-bold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
              Connected Systems
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[rgba(0,135,90,0.1)] text-[#00875A] dark:text-[#10B981]">
              <GitFork className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-[#002654] dark:text-white">
              0
            </div>
            <div className="mt-1.5 flex items-center gap-1.5 text-xs text-[#00875A] dark:text-[#10B981]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Awaiting node registration</span>
            </div>
          </CardContent>
        </Card>

        <Card telemetryAccent="cleared">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-bold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
              Consent Compliance
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[rgba(0,135,90,0.1)] text-[#00875A] dark:text-[#10B981]">
              <ShieldCheck className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-[#002654] dark:text-white">
              100%
            </div>
            <div className="mt-1.5 text-xs text-[#00875A] dark:text-[#10B981]">
              <span>Zero compliance alerts</span>
            </div>
          </CardContent>
        </Card>

        <Card telemetryAccent="attention">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-bold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
              Facility Connectivity
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[rgba(11,60,120,0.1)] text-[#0B3C78] dark:bg-[#1f3d6b] dark:text-[#8da8de]">
              <Building2 className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-[#002654] dark:text-white">
              Active
            </div>
            <div className="mt-1.5 text-xs text-[#002654] dark:text-[#8da8de]">
              <span>Facility Gateway Ready</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* FHIR Nodes Table */}
      <Card>
        <CardHeader className="border-b border-[rgba(11,60,120,0.08)] dark:border-[#1E3046]">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <CardTitle className="text-lg">Connected Interoperability Nodes</CardTitle>
              <CardDescription>
                Live synchronization status across clinical departments and diagnostic
                laboratories.
              </CardDescription>
            </div>
            <Badge variant="cleared">Active Network</Badge>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {fhirNodes.length > 0 ? (
            <div className="divide-y divide-[rgba(11,60,120,0.06)] dark:divide-[#1E3046]">
              {fhirNodes.map((node) => (
                <div
                  key={node.id}
                  className="flex flex-col justify-between gap-4 p-5 transition-colors hover:bg-[#f7f9ff] sm:flex-row sm:items-center dark:hover:bg-[#162436]/50"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[rgba(0,168,150,0.12)] text-[#00A896] dark:text-[#0ED2B0]">
                      <Server className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[#002654] dark:text-white">
                          {node.name}
                        </span>
                        <Badge variant="cleared" className="text-[10px]">
                          {node.status}
                        </Badge>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[#737781] dark:text-[#94A3B8]">
                        <span className="font-mono text-[#006b5f] dark:text-[#0ED2B0]">
                          {node.endpoint}
                        </span>
                        <span>•</span>
                        <span>Records Synced: {node.recordsSynced}</span>
                        <span>•</span>
                        <span className="text-[#00875A] dark:text-[#10B981]">
                          Compliance: {node.compliance}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" className="gap-1.5 text-xs">
                      <span>Inspect Node</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center p-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[rgba(0,168,150,0.12)] text-[#00A896] dark:bg-[rgba(14,210,176,0.15)] dark:text-[#0ED2B0]">
                <GitFork className="h-7 w-7" />
              </div>
              <h3 className="mt-4 text-base font-bold text-[#002654] dark:text-white">
                No Interoperability Channels Registered
              </h3>
              <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#434750] dark:text-[#94A3B8]">
                Connect your clinical hospital EHR gateways, diagnostic laboratory feeds,
                and department nodes to start synchronizing encrypted health records.
              </p>
              <div className="mt-6 flex items-center gap-3">
                <Link href="/org/nodes">
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1.5 text-xs font-semibold"
                  >
                    <Server className="h-3.5 w-3.5" />
                    <span>Register Facility Channel</span>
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

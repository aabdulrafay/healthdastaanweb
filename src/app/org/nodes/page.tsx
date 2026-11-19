"use client";

import { useState } from "react";
import {
  GitFork,
  Server,
  Plus,
  CheckCircle2,
  KeyRound,
  RotateCw,
  Trash2,
  Activity,
  Copy,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface FhirNode {
  id: string;
  name: string;
  endpoint: string;
  status: "Operational" | "Maintenance";
  recordsSynced: string;
  compliance: string;
  latency: string;
}

interface ApiClientItem {
  id: string;
  name: string;
  clientId: string;
  scopes: string[];
  status: "active" | "revoked";
  createdAt: string;
}

export default function OrganizationNodesPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fhirNodes: FhirNode[] = [
    {
      id: "NODE-PK-01",
      name: "Main Clinical Hospital EHR Gateway",
      endpoint: "https://fhir.healthdastaan.com/r4",
      status: "Operational",
      recordsSynced: "14,820",
      compliance: "100%",
      latency: "14 ms",
    },
    {
      id: "NODE-PK-02",
      name: "Psychiatric & Mental Health Department Subnode",
      endpoint: "https://mentalhealth.healthdastaan.com/fhir",
      status: "Operational",
      recordsSynced: "3,410",
      compliance: "100%",
      latency: "18 ms",
    },
    {
      id: "NODE-PK-03",
      name: "Decentralized Diagnostic Pathology Lab",
      endpoint: "https://labs.healthdastaan.com/r4",
      status: "Operational",
      recordsSynced: "9,250",
      compliance: "99.8%",
      latency: "22 ms",
    },
  ];

  const apiClients: ApiClientItem[] = [
    {
      id: "client-001",
      name: "Hospital Internal EHR Ingress Pipeline",
      clientId: "hd_cli_live_9a8f102c44",
      scopes: ["phr.read", "phr.write", "fhir.r4.export"],
      status: "active",
      createdAt: "Nov 01, 2026",
    },
    {
      id: "client-002",
      name: "Pathology LIS Automation Bridge",
      clientId: "hd_cli_live_77bc3301de",
      scopes: ["phr.write/diagnostic-report"],
      status: "active",
      createdAt: "Nov 05, 2026",
    },
    {
      id: "client-003",
      name: "Radiology PACS Tele-Imaging Gateway",
      clientId: "hd_cli_live_11fa9942a0",
      scopes: ["phr.read", "imaging.dicom.link"],
      status: "active",
      createdAt: "Nov 12, 2026",
    },
  ];

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#002654] dark:text-white">
              Interoperability Nodes & Integration Clients
            </h1>
            <Badge variant="cleared">HL7 FHIR R4 Ready</Badge>
          </div>
          <p className="mt-1 text-sm text-[#434750] dark:text-[#94A3B8]">
            Configure HL7 FHIR R4 federation endpoints and issue OAuth2 client credentials
            for hospital EHR/LIS systems.
          </p>
        </div>

        <Button onClick={() => setModalOpen(true)} className="gap-2 font-bold shadow-xs">
          <Plus className="h-4 w-4" />
          <span>Provision Integration Client</span>
        </Button>
      </div>

      {/* KPI Overview */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card telemetryAccent="cleared">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-bold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
              Active FHIR Nodes
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[rgba(0,135,90,0.1)] text-[#00875A] dark:text-[#10B981]">
              <GitFork className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-[#002654] dark:text-white">
              3
            </div>
            <div className="mt-1 text-xs text-[#00875A] dark:text-[#10B981]">
              <span>All gateways operational</span>
            </div>
          </CardContent>
        </Card>

        <Card telemetryAccent="monitoring">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-bold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
              API Clients
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[rgba(0,168,150,0.12)] text-[#00A896] dark:text-[#0ED2B0]">
              <KeyRound className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-[#002654] dark:text-white">
              3
            </div>
            <div className="mt-1 text-xs text-[#006b5f] dark:text-[#0ED2B0]">
              <span>OAuth2 M2M tokens active</span>
            </div>
          </CardContent>
        </Card>

        <Card telemetryAccent="attention">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-bold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
              Records Synced
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#002654]/10 text-[#002654] dark:bg-white/10 dark:text-white">
              <Server className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-[#002654] dark:text-white">
              27,480
            </div>
            <div className="mt-1 text-xs text-[#434750] dark:text-[#94A3B8]">
              <span>Synchronized across federation</span>
            </div>
          </CardContent>
        </Card>

        <Card telemetryAccent="cleared">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-bold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
              Mean Gateway Latency
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[rgba(0,135,90,0.1)] text-[#00875A] dark:text-[#10B981]">
              <Activity className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-[#002654] dark:text-white">
              18 ms
            </div>
            <div className="mt-1 text-xs text-[#00875A] dark:text-[#10B981]">
              <span>Sub-25ms target met</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Section 1: Active FHIR Nodes */}
      <div>
        <h2 className="text-lg font-extrabold text-[#002654] dark:text-white">
          Active FHIR Federation Gateways
        </h2>
        <p className="text-xs text-[#737781] dark:text-[#94A3B8]">
          Hospital departments and external clinical systems communicating over HL7 FHIR
          R4 standard interfaces.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {fhirNodes.map((node) => (
            <Card
              key={node.id}
              telemetryAccent="cleared"
              className="transition-all hover:border-[#00A896]/40 hover:shadow-md"
            >
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className="font-mono text-[10px]">
                    {node.id}
                  </Badge>
                  <Badge variant="cleared" className="text-[10px]">
                    <CheckCircle2 className="h-3 w-3" /> {node.status}
                  </Badge>
                </div>

                <h3 className="mt-3 text-sm font-extrabold text-[#002654] dark:text-white">
                  {node.name}
                </h3>

                <p className="mt-1 font-mono text-[11px] break-all text-[#00A896]">
                  {node.endpoint}
                </p>

                <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[rgba(11,60,120,0.06)] pt-3 text-xs dark:border-[#1E3046]">
                  <div>
                    <span className="text-[10px] text-[#737781]">Synced:</span>
                    <p className="font-bold text-[#121d27] dark:text-[#f1f5f9]">
                      {node.recordsSynced}
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#737781]">FHIR Pass:</span>
                    <p className="font-bold text-[#00875A] dark:text-[#10B981]">
                      {node.compliance}
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#737781]">Latency:</span>
                    <p className="font-bold text-[#00A896]">{node.latency}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Section 2: Provisioned API Clients */}
      <div>
        <h2 className="text-lg font-extrabold text-[#002654] dark:text-white">
          Provisioned Integration Clients (Machine-to-Machine)
        </h2>
        <p className="text-xs text-[#737781] dark:text-[#94A3B8]">
          Managed client IDs and cryptographic scopes used by laboratory and hospital
          backends.
        </p>

        <div className="mt-4 space-y-3">
          {apiClients.map((client) => (
            <Card
              key={client.id}
              className="transition-all hover:border-[#00A896]/40 hover:shadow-xs"
            >
              <CardContent className="p-4 sm:p-5">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-extrabold text-[#002654] dark:text-white">
                        {client.name}
                      </span>
                      <Badge variant="cleared" className="text-[10px]">
                        Active
                      </Badge>
                    </div>

                    <div className="mt-1 flex items-center gap-2">
                      <span className="font-mono text-xs text-[#737781] dark:text-[#94A3B8]">
                        Client ID: {client.clientId}
                      </span>
                      <button
                        onClick={() => handleCopy(client.clientId, client.id)}
                        className="text-[#00A896] hover:text-[#006b5f]"
                        title="Copy Client ID"
                      >
                        <Copy className="h-3 w-3" />
                      </button>
                      {copiedId === client.id && (
                        <span className="text-[10px] text-[#00875A]">Copied!</span>
                      )}
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] text-[#737781]">Scopes:</span>
                      {client.scopes.map((scope) => (
                        <Badge
                          key={scope}
                          variant="outline"
                          className="font-mono text-[10px]"
                        >
                          {scope}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => alert(`Secret rotated for ${client.name}`)}
                      className="gap-1 text-xs"
                    >
                      <RotateCw className="h-3.5 w-3.5 text-[#00A896]" />
                      <span>Rotate Key</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => alert(`Client ${client.name} revoked`)}
                      className="h-8 text-xs text-[#BA1A1A] hover:bg-red-50 dark:hover:bg-red-950/30"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Revoke</span>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Provision Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="shadow-clinical-3 w-full max-w-lg rounded-3xl border border-[rgba(11,60,120,0.15)] bg-white p-6 dark:border-[#1E3046] dark:bg-[#111C2A]">
            <div className="flex items-center justify-between border-b border-[rgba(11,60,120,0.08)] pb-3 dark:border-[#1E3046]">
              <h3 className="text-base font-extrabold text-[#002654] dark:text-white">
                Provision New Integration Client
              </h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setModalOpen(false)}
                className="font-bold"
              >
                Close
              </Button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                alert(
                  "Client provisioned successfully! Secret key generated and displayed once."
                );
                setModalOpen(false);
              }}
              className="mt-4 space-y-3.5"
            >
              <div className="space-y-1">
                <Label htmlFor="client-name">Application / Client Name</Label>
                <Input
                  id="client-name"
                  required
                  placeholder="e.g. Inpatient ICU Monitor Stream"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="client-desc">System Description</Label>
                <Input
                  id="client-desc"
                  placeholder="e.g. Automated telemetry feeder from ICU bedside monitors"
                />
              </div>

              <div className="space-y-2">
                <Label>Authorized Scopes</Label>
                <div className="space-y-1.5 text-xs">
                  <label className="flex items-center gap-2 text-[#434750] dark:text-[#94A3B8]">
                    <input
                      type="checkbox"
                      defaultChecked
                      className="rounded border-[#00A896] text-[#00A896]"
                    />
                    <span>phr.read (Read longitudinal FHIR observations)</span>
                  </label>
                  <label className="flex items-center gap-2 text-[#434750] dark:text-[#94A3B8]">
                    <input
                      type="checkbox"
                      defaultChecked
                      className="rounded border-[#00A896] text-[#00A896]"
                    />
                    <span>phr.write (Ingest lab and vitals diagnostic records)</span>
                  </label>
                  <label className="flex items-center gap-2 text-[#434750] dark:text-[#94A3B8]">
                    <input
                      type="checkbox"
                      className="rounded border-[#00A896] text-[#00A896]"
                    />
                    <span>fhir.r4.export (Full FHIR bulk data export)</span>
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" className="font-bold">
                  Generate Credentials
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

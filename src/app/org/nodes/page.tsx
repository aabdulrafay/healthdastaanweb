"use client";

import { useEffect, useState } from "react";
import {
  KeyRound,
  Plus,
  Trash2,
  Copy,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { orgService } from "@/features/org/org-service";
import type { ApiClient } from "@/features/org/org-contracts";
import { getUserFacingErrorMessage } from "@/lib/api-client";

const AVAILABLE_SCOPES = [
  { id: "fhir:read", label: "Read FHIR records (fhir:read)" },
  { id: "fhir:write", label: "Ingest FHIR records (fhir:write)" },
  { id: "appointments:read", label: "Read appointments (appointments:read)" },
];

export default function OrganizationNodesPage() {
  const [clients, setClients] = useState<ApiClient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [selectedScopes, setSelectedScopes] = useState<string[]>(["fhir:read"]);
  const [submitting, setSubmitting] = useState(false);
  const [createdSecret, setCreatedSecret] = useState<{
    clientId: string;
    clientSecret: string;
  } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadClients = async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await orgService.listApiClients();
      setClients(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(
        getUserFacingErrorMessage(
          err,
          "Unable to load API integration clients for this organization."
        )
      );
      setClients([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    orgService
      .listApiClients()
      .then((list) => {
        if (!active) return;
        setError(null);
        setClients(Array.isArray(list) ? list : []);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          getUserFacingErrorMessage(
            err,
            "Unable to load API integration clients for this organization."
          )
        );
        setClients([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const toggleScope = (scope: string) => {
    setSelectedScopes((prev) =>
      prev.includes(scope) ? prev.filter((s) => s !== scope) : [...prev, scope]
    );
  };

  const handleCreateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || selectedScopes.length === 0) return;
    setSubmitting(true);
    setError(null);
    try {
      const created = await orgService.createApiClient({
        name: newName.trim(),
        scopes: selectedScopes,
      });
      if (created.clientSecret) {
        setCreatedSecret({
          clientId: created.clientId,
          clientSecret: created.clientSecret,
        });
      }
      setNewName("");
      setModalOpen(false);
      await loadClients();
    } catch (err) {
      setError(getUserFacingErrorMessage(err, "Failed to provision API client."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleRevoke = async (id: string) => {
    setError(null);
    try {
      await orgService.revokeApiClient(id);
      await loadClients();
    } catch (err) {
      setError(getUserFacingErrorMessage(err, "Failed to revoke API client."));
    }
  };

  const handleCopy = (text: string, id: string) => {
    void navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#002654] dark:text-white">
              Organization API Integration Clients
            </h1>
            <Badge variant="cleared">OAuth2 Client Credentials</Badge>
          </div>
          <p className="mt-1 text-sm text-[#434750] dark:text-[#94A3B8]">
            Manage live EHR and laboratory machine-to-machine credentials for your
            verified organization.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => void loadClients()}
            disabled={loading}
            className="gap-1.5"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button
            size="sm"
            onClick={() => setModalOpen(true)}
            className="gap-1.5 font-bold"
          >
            <Plus className="h-4 w-4" />
            Provision Client
          </Button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-300 bg-red-50 p-3 text-xs font-medium text-[#BA1A1A] dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {createdSecret && (
        <div className="space-y-2 rounded-2xl border border-[#00A896]/40 bg-[#edfbf8] p-4 text-xs text-[#002654] dark:bg-[#002654]/30 dark:text-white">
          <div className="flex items-center gap-2 font-bold text-[#006b5f] dark:text-[#0ED2B0]">
            <CheckCircle2 className="h-4 w-4" />
            Store this client secret now — it will not be displayed again.
          </div>
          <div className="grid gap-1 font-mono text-[11px]">
            <div>Client ID: {createdSecret.clientId}</div>
            <div className="flex items-center gap-2">
              <span>Client Secret: {createdSecret.clientSecret}</span>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleCopy(createdSecret.clientSecret, "new-secret")}
              >
                {copiedId === "new-secret" ? "Copied" : "Copy"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-[#737781]">
            Loading organization API clients...
          </CardContent>
        </Card>
      ) : clients.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <KeyRound className="mb-3 h-8 w-8 text-[#00A896]" />
            <p className="text-sm font-bold text-[#002654] dark:text-white">
              No API integration clients provisioned
            </p>
            <p className="mt-1 max-w-md text-xs text-[#737781] dark:text-[#94A3B8]">
              Verified organization owners and admins can provision OAuth2 credentials to
              integrate external EHR or lab systems.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {clients.map((client) => (
            <Card key={client.id}>
              <CardHeader className="pb-2">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[#002654] dark:text-white">
                        {client.name}
                      </span>
                      <Badge
                        variant={client.status === "active" ? "cleared" : "destructive"}
                      >
                        {client.status}
                      </Badge>
                    </div>
                    <div className="mt-1 flex items-center gap-2 font-mono text-xs text-[#737781]">
                      <span>{client.clientId}</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(client.clientId, client.id)}
                        className="text-[#00A896] hover:underline"
                      >
                        <Copy className="h-3 w-3" />
                      </button>
                      {copiedId === client.id && <span>Copied</span>}
                    </div>
                  </div>

                  {client.status === "active" && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => void handleRevoke(client.id)}
                      className="gap-1 text-xs text-[#BA1A1A] hover:bg-red-50 dark:hover:bg-red-950/30"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Revoke
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="flex flex-wrap items-center gap-1.5 pt-0 text-xs">
                {client.scopes?.map((scope) => (
                  <Badge key={scope} variant="outline" className="font-mono text-[10px]">
                    {scope}
                  </Badge>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl border border-[rgba(11,60,120,0.15)] bg-white p-6 dark:border-[#1E3046] dark:bg-[#111C2A]">
            <h3 className="text-base font-extrabold text-[#002654] dark:text-white">
              Provision Organization API Client
            </h3>
            <form onSubmit={handleCreateClient} className="mt-4 space-y-4">
              <div className="space-y-1">
                <Label htmlFor="client-name">Application / Client Name</Label>
                <Input
                  id="client-name"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Pathology LIS Integration"
                />
              </div>

              <div className="space-y-2">
                <Label>Authorized Scopes</Label>
                <div className="space-y-1.5 text-xs">
                  {AVAILABLE_SCOPES.map((s) => (
                    <label
                      key={s.id}
                      className="flex items-center gap-2 text-[#434750] dark:text-[#94A3B8]"
                    >
                      <input
                        type="checkbox"
                        checked={selectedScopes.includes(s.id)}
                        onChange={() => toggleScope(s.id)}
                      />
                      <span>{s.label}</span>
                    </label>
                  ))}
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
                <Button
                  type="submit"
                  disabled={submitting || selectedScopes.length === 0}
                  className="font-bold"
                >
                  {submitting ? "Provisioning..." : "Generate Credentials"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

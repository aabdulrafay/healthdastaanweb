"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Database,
  BrainCircuit,
  Server,
  RefreshCw,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowLeft,
  Activity,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { BrandEmblem } from "@/components/ui/brand-emblem";
import { apiClient, ApiError } from "@/lib/api-client";
import { BackendHealthResponse } from "@/types";

interface StatusClientProps {
  apiBaseUrl: string;
}

export function StatusClient({ apiBaseUrl }: StatusClientProps) {
  const [loading, setLoading] = useState(true);
  const [healthData, setHealthData] = useState<BackendHealthResponse | null>(null);
  const [error, setError] = useState<ApiError | Error | null>(null);
  const [lastChecked, setLastChecked] = useState<string | null>(null);

  const fetchHealth = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiClient.get<BackendHealthResponse>("/v1/health");
      setHealthData(data);
    } catch (err) {
      setHealthData(null);
      setError(
        err instanceof Error ? err : new Error("Failed to communicate with backend")
      );
    } finally {
      setLoading(false);
      setLastChecked(new Date().toLocaleTimeString());
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    apiClient
      .get<BackendHealthResponse>("/v1/health")
      .then((data) => {
        if (!ignore) {
          setHealthData(data);
          setError(null);
        }
      })
      .catch((err) => {
        if (!ignore) {
          setHealthData(null);
          setError(
            err instanceof Error ? err : new Error("Failed to communicate with backend")
          );
        }
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false);
          setLastChecked(new Date().toLocaleTimeString());
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  const getStatusBadge = (status?: string) => {
    switch (status?.toLowerCase()) {
      case "ok":
      case "up":
        return (
          <Badge variant="cleared" className="gap-1.5 py-1">
            <CheckCircle2 className="h-3 w-3" />
            <span>Operational</span>
          </Badge>
        );
      case "degraded":
        return (
          <Badge variant="tracking" className="gap-1.5 py-1">
            <AlertTriangle className="h-3 w-3" />
            <span>Degraded</span>
          </Badge>
        );
      default:
        return (
          <Badge variant="urgent" className="gap-1.5 py-1">
            <XCircle className="h-3 w-3" />
            <span>Offline / Unreachable</span>
          </Badge>
        );
    }
  };

  const isHealthy =
    healthData?.status === "ok" || healthData?.services?.backend?.status === "up";

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Top Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="inline-flex items-center text-xs font-semibold text-[#006b5f] transition-colors hover:text-[#002654]"
            >
              <ArrowLeft className="me-1 h-3.5 w-3.5" />
              <span>Back to Home</span>
            </Link>
          </div>
          <div className="mt-2 flex items-center gap-3">
            <BrandEmblem size={34} />
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-[var(--on-surface)]">
                System Diagnostics &amp; Telemetry
              </h1>
              <p className="text-xs text-[var(--on-surface-variant)]">
                Real-time health verification from Next.js Web App to NestJS Backend at{" "}
                <code className="rounded bg-[var(--surface-container-high)] px-1.5 py-0.5 font-mono text-xs font-semibold text-[#002654]">
                  GET /v1/health
                </code>
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchHealth}
            disabled={loading}
            className="gap-2"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh Diagnostics</span>
          </Button>
        </div>
      </div>

      {/* Target Base URL Info Bar */}
      <div className="shadow-clinical-1 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[rgba(11,60,120,0.1)] bg-white p-4">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-[#00a896]" />
          <span className="text-xs font-bold text-[var(--on-surface)]">
            Target API Host:
          </span>
          <code className="rounded bg-[var(--surface-container-low)] px-2.5 py-0.5 font-mono text-xs font-bold text-[#002654]">
            {apiBaseUrl}
          </code>
        </div>
        {lastChecked && (
          <div className="text-xs font-medium text-[var(--outline)]">
            Last probe: {lastChecked}
          </div>
        )}
      </div>

      {/* Connectivity Alert if backend fails */}
      {error && (
        <Alert variant="warning" className="border-amber-500/30 bg-amber-500/10">
          <AlertTriangle className="h-4 w-4 text-amber-600" />
          <AlertTitle className="font-bold text-amber-950">
            Backend Endpoint Unreachable
          </AlertTitle>
          <AlertDescription className="text-xs text-amber-900">
            <p className="mb-2">
              The web app attempted to call{" "}
              <code className="font-mono">{apiBaseUrl}/v1/health</code> but could not
              establish a connection:
            </p>
            <div className="rounded-lg bg-white/90 p-2.5 font-mono text-xs text-red-700">
              {error.message}
            </div>
            <p className="mt-2 text-[11px] text-[var(--on-surface-variant)]">
              Note: When running locally, ensure your NestJS backend is running on{" "}
              <code className="font-mono font-bold">http://localhost:3000</code>. When
              running in Docker, verify that both containers are attached to the{" "}
              <code className="font-mono font-bold">healthdastaan-net</code> Docker
              network.
            </p>
          </AlertDescription>
        </Alert>
      )}

      {/* Three Core Subsystem Health Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* Backend API */}
        <Card accent={isHealthy ? "cleared" : "critical"}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-label-md tracking-wider text-[var(--outline)] uppercase">
              NestJS Backend
            </CardTitle>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#002654]/10 text-[#002654]">
              <Server className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="pt-1">
              {getStatusBadge(
                healthData?.services?.backend?.status ||
                  (healthData?.status === "ok" ? "ok" : undefined)
              )}
            </div>
            <p className="text-xs text-[var(--on-surface-variant)]">
              {healthData?.services?.backend?.message || "REST API /v1 Gateway"}
            </p>
          </CardContent>
        </Card>

        {/* Database */}
        <Card accent={isHealthy ? "cleared" : "critical"}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-label-md tracking-wider text-[var(--outline)] uppercase">
              PostgreSQL
            </CardTitle>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#00875a]/10 text-[#00875a]">
              <Database className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="pt-1">
              {getStatusBadge(
                healthData?.services?.database?.status ||
                  (healthData?.status === "ok" ? "ok" : undefined)
              )}
            </div>
            <p className="text-xs text-[var(--on-surface-variant)]">
              {healthData?.services?.database?.message || "Database Connection Pool"}
            </p>
          </CardContent>
        </Card>

        {/* AI Mental Health Module */}
        <Card accent={isHealthy ? "cleared" : "critical"}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-label-md tracking-wider text-[var(--outline)] uppercase">
              AI Assessment
            </CardTitle>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#00a896]/10 text-[#006b5f]">
              <BrainCircuit className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="pt-1">
              {getStatusBadge(
                healthData?.services?.ai?.status ||
                  (healthData?.status === "ok" ? "ok" : undefined)
              )}
            </div>
            <p className="text-xs text-[var(--on-surface-variant)]">
              {healthData?.services?.ai?.message || "Inference & Assessment Engine"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Raw Payload Diagnostic Inspector */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-bold text-[var(--on-surface)]">
              Diagnostic Raw Response
            </CardTitle>
            <Badge variant="primary" className="font-mono text-[10px]">
              GET /v1/health
            </Badge>
          </div>
          <CardDescription className="text-xs text-[var(--on-surface-variant)]">
            Validates end-to-end network wiring, CORS configuration, and JSON response
            serialization.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <pre className="max-h-64 overflow-x-auto rounded-xl border border-[#1E3046] bg-[#0B131E] p-4 font-mono text-xs text-[#CBD5E1]">
            {healthData
              ? JSON.stringify(healthData, null, 2)
              : error
                ? JSON.stringify(
                    {
                      error: true,
                      message: error.message,
                      targetHost: apiBaseUrl,
                      status: "offline",
                    },
                    null,
                    2
                  )
                : loading
                  ? "// Probing backend at " + apiBaseUrl + "/v1/health..."
                  : "// No diagnostic data available"}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}

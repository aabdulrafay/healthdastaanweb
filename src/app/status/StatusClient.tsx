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
          <Badge variant="success" className="gap-1">
            <CheckCircle2 className="h-3 w-3" />
            <span>Operational</span>
          </Badge>
        );
      case "degraded":
        return (
          <Badge variant="warning" className="gap-1">
            <AlertTriangle className="h-3 w-3" />
            <span>Degraded</span>
          </Badge>
        );
      default:
        return (
          <Badge variant="destructive" className="gap-1">
            <XCircle className="h-3 w-3" />
            <span>Offline / Unreachable</span>
          </Badge>
        );
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Top Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="inline-flex items-center text-xs font-medium text-slate-500 hover:text-slate-900"
            >
              <ArrowLeft className="me-1 h-3.5 w-3.5" />
              <span>Back to Home</span>
            </Link>
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            System Diagnostics & End-to-End Status
          </h1>
          <p className="text-sm text-slate-500">
            Real-time health verification from Next.js Web App to NestJS Backend at{" "}
            <code className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-blue-700">
              GET /v1/health
            </code>
          </p>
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
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3.5 text-xs text-slate-600 shadow-2xs">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-800">Target API Host:</span>
          <code className="rounded bg-slate-100 px-2 py-0.5 font-mono text-blue-600">
            {apiBaseUrl}
          </code>
        </div>
        {lastChecked && <div className="text-slate-400">Last probe: {lastChecked}</div>}
      </div>

      {/* Connectivity Alert if backend fails */}
      {error && (
        <Alert variant="warning" className="border-amber-300 bg-amber-50">
          <AlertTriangle className="h-4 w-4 text-amber-600" />
          <AlertTitle className="text-amber-900">Backend Endpoint Unreachable</AlertTitle>
          <AlertDescription className="text-amber-800">
            <p className="mb-2">
              The web app attempted to call{" "}
              <code className="font-mono text-xs">{apiBaseUrl}/v1/health</code> but could
              not establish a connection:
            </p>
            <div className="rounded-md bg-white/80 p-2 font-mono text-xs text-red-600">
              {error.message}
            </div>
            <p className="mt-2 text-xs text-slate-600">
              Note: When running locally, ensure your NestJS backend is running on{" "}
              <code className="font-mono">http://localhost:3000</code>. When running in
              Docker, verify that both containers are attached to the{" "}
              <code className="font-mono">healthdastaan-net</code> Docker network.
            </p>
          </AlertDescription>
        </Alert>
      )}

      {/* Three Core Subsystem Health Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* Backend API */}
        <Card className="border-slate-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">NestJS Backend</CardTitle>
            <Server className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="pt-1">
              {getStatusBadge(
                healthData?.services?.backend?.status ||
                  (healthData?.status === "ok" ? "ok" : undefined)
              )}
            </div>
            <p className="text-xs text-slate-500">
              {healthData?.services?.backend?.message || "REST API /v1 Gateway"}
            </p>
          </CardContent>
        </Card>

        {/* Database */}
        <Card className="border-slate-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">PostgreSQL Database</CardTitle>
            <Database className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="pt-1">
              {getStatusBadge(
                healthData?.services?.database?.status ||
                  (healthData?.status === "ok" ? "ok" : undefined)
              )}
            </div>
            <p className="text-xs text-slate-500">
              {healthData?.services?.database?.message || "Database Connection Pool"}
            </p>
          </CardContent>
        </Card>

        {/* AI Mental Health Module */}
        <Card className="border-slate-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">AI Mental Health</CardTitle>
            <BrainCircuit className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="pt-1">
              {getStatusBadge(
                healthData?.services?.ai?.status ||
                  (healthData?.status === "ok" ? "ok" : undefined)
              )}
            </div>
            <p className="text-xs text-slate-500">
              {healthData?.services?.ai?.message || "Inference & Assessment Engine"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Raw Payload Diagnostic Inspector */}
      <Card className="border-slate-200">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold">
              Diagnostic Raw Response
            </CardTitle>
            <Badge variant="outline" className="font-mono text-[10px]">
              GET /v1/health
            </Badge>
          </div>
          <CardDescription>
            Validates end-to-end network wiring, CORS configuration, and JSON response
            serialization.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <pre className="max-h-64 overflow-x-auto rounded-xl bg-slate-900 p-4 font-mono text-xs text-slate-100">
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

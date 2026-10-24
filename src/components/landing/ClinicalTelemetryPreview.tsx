"use client";

import React, { useState } from "react";
import {
  HeartPulse,
  Activity,
  BrainCircuit,
  ShieldCheck,
  GitFork,
  TrendingUp,
} from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function ClinicalTelemetryPreview() {
  const [activeTab, setActiveTab] = useState<"vitals" | "consent" | "fhir">("vitals");

  return (
    <div className="shadow-clinical-2 w-full rounded-2xl border border-[rgba(11,60,120,0.1)] bg-white/90 p-5 backdrop-blur-md sm:p-7 dark:border-[#1E3046] dark:bg-[#111C2A]/90">
      {/* Top Header of Preview Card */}
      <div className="flex flex-col justify-between gap-4 border-b border-[rgba(11,60,120,0.08)] pb-5 sm:flex-row sm:items-center dark:border-[#1E3046]">
        <div className="flex items-center gap-3">
          <div className="shadow-clinical-1 flex h-11 w-11 items-center justify-center rounded-xl bg-[#002654] text-white dark:bg-[#1f3d6b]">
            <Activity className="h-6 w-6 text-[#0ED2B0]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold tracking-tight text-[#002654] dark:text-[#F1F5F9]">
                Live Patient Clinical Telemetry
              </span>
              <Badge variant="cleared" className="text-[10px]">
                Active Feed
              </Badge>
            </div>
            <p className="text-xs text-[#434750] dark:text-[#94A3B8]">
              Decentralized Health Record • Patient ID:{" "}
              <span className="font-mono text-[#006b5f] dark:text-[#0ED2B0]">
                #HD-PK-8842
              </span>
            </p>
          </div>
        </div>

        {/* View Switcher Pills */}
        <div className="flex items-center gap-1 rounded-lg bg-[#edf4ff] p-1 text-xs dark:bg-[#162436]">
          <button
            type="button"
            onClick={() => setActiveTab("vitals")}
            className={`rounded-md px-3 py-1.5 font-semibold transition-all ${
              activeTab === "vitals"
                ? "shadow-clinical-1 bg-[#002654] text-white"
                : "text-[#434750] hover:text-[#002654] dark:text-[#CBD5E1] dark:hover:text-white"
            }`}
          >
            Vitals & Labs
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("consent")}
            className={`rounded-md px-3 py-1.5 font-semibold transition-all ${
              activeTab === "consent"
                ? "shadow-clinical-1 bg-[#002654] text-white"
                : "text-[#434750] hover:text-[#002654] dark:text-[#CBD5E1] dark:hover:text-white"
            }`}
          >
            Consent Contract
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("fhir")}
            className={`rounded-md px-3 py-1.5 font-semibold transition-all ${
              activeTab === "fhir"
                ? "shadow-clinical-1 bg-[#002654] text-white"
                : "text-[#434750] hover:text-[#002654] dark:text-[#CBD5E1] dark:hover:text-white"
            }`}
          >
            FHIR Topology
          </button>
        </div>
      </div>

      {/* Tab 1: Vitals & Labs */}
      {activeTab === "vitals" && (
        <div className="mt-6 space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Blood Pressure (Cleared) */}
            <Card
              telemetryAccent="cleared"
              className="bg-[#f7f9ff]/80 dark:bg-[#162436]/60"
            >
              <CardHeader className="p-4 pb-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
                    Blood Pressure
                  </span>
                  <Badge variant="cleared">Normal</Badge>
                </div>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold text-[#002654] dark:text-white">
                    120/80
                  </span>
                  <span className="text-xs font-semibold text-[#00875A] dark:text-[#10B981]">
                    mmHg
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-1.5 text-[11px] text-[#434750] dark:text-[#CBD5E1]">
                  <TrendingUp className="h-3 w-3 text-[#00875A]" />
                  <span>Stable across 30 days</span>
                </div>
              </CardContent>
            </Card>

            {/* Heart Rate (Monitoring) */}
            <Card
              telemetryAccent="monitoring"
              className="bg-[#f7f9ff]/80 dark:bg-[#162436]/60"
            >
              <CardHeader className="p-4 pb-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
                    Heart Rate
                  </span>
                  <HeartPulse className="h-4 w-4 animate-pulse text-[#00A896]" />
                </div>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold text-[#002654] dark:text-white">
                    72
                  </span>
                  <span className="text-xs font-semibold text-[#006b5f] dark:text-[#0ED2B0]">
                    bpm
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-1.5 text-[11px] text-[#434750] dark:text-[#CBD5E1]">
                  <span className="shadow-telemetry-glow inline-block h-2 w-2 rounded-full bg-[#00A896]" />
                  <span>Resting sinus rhythm</span>
                </div>
              </CardContent>
            </Card>

            {/* Oxygen Saturation */}
            <Card
              telemetryAccent="cleared"
              className="bg-[#f7f9ff]/80 dark:bg-[#162436]/60"
            >
              <CardHeader className="p-4 pb-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
                    SpO2 Oxygen
                  </span>
                  <Badge variant="cleared">Cleared</Badge>
                </div>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold text-[#002654] dark:text-white">
                    98.5%
                  </span>
                  <span className="text-xs font-semibold text-[#00875A] dark:text-[#10B981]">
                    SpO2
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-1.5 text-[11px] text-[#434750] dark:text-[#CBD5E1]">
                  <span>Ambient room air</span>
                </div>
              </CardContent>
            </Card>

            {/* Mental Health Cognitive Index */}
            <Card
              telemetryAccent="attention"
              className="bg-[#f7f9ff]/80 dark:bg-[#162436]/60"
            >
              <CardHeader className="p-4 pb-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
                    Cognitive Index
                  </span>
                  <BrainCircuit className="h-4 w-4 text-[#0B3C78] dark:text-[#8da8de]" />
                </div>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold text-[#002654] dark:text-white">
                    88<span className="text-base text-[#737781]">/100</span>
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-1.5 text-[11px] text-[#006b5f] dark:text-[#86b299]">
                  <span>Low Anxiety • Stable Affect</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Progress Tracker with Brand Gradient */}
          <div className="rounded-xl border border-[rgba(11,60,120,0.08)] bg-white p-4 dark:border-[#1E3046] dark:bg-[#162436]">
            <div className="flex items-center justify-between text-xs font-semibold text-[#002654] dark:text-[#F1F5F9]">
              <span>Consolidated Care Plan Execution Progress</span>
              <span className="font-mono text-[#00875A] dark:text-[#10B981]">
                92% Verified
              </span>
            </div>
            {/* Gradient Progress Bar */}
            <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[rgba(11,60,120,0.08)] dark:bg-white/10">
              <div
                className="bg-brand-gradient h-full rounded-full transition-all duration-500"
                style={{ width: "92%" }}
              />
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#737781] dark:text-[#94A3B8]">
              <span>Cardiology Records: Synced</span>
              <span>Psychiatry Longitudinal Notes: Consented</span>
              <span>Biometric Stream: Live</span>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Consent Contract */}
      {activeTab === "consent" && (
        <div className="mt-6 space-y-4">
          <div className="rounded-xl border border-[rgba(0,168,150,0.25)] bg-[rgba(0,168,150,0.04)] p-4 dark:bg-[rgba(0,168,150,0.08)]">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-[#00875A] dark:text-[#10B981]" />
                <span className="font-bold text-[#002654] dark:text-white">
                  Dynamic Patient Consent Contract #CST-2026-981
                </span>
              </div>
              <Badge variant="cleared">Enforced On Every API Request</Badge>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#434750] dark:text-[#CBD5E1]">
              The patient maintains sovereign data ownership. Access permissions are
              verified cryptographically by the NestJS backend on every route.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-[rgba(11,60,120,0.08)] bg-white p-3.5 dark:border-[#1E3046] dark:bg-[#162436]">
              <div className="text-xs font-semibold text-[#002654] dark:text-white">
                Longitudinal Labs
              </div>
              <div className="mt-1 flex items-center justify-between">
                <span className="text-xs text-[#737781]">General Hospital</span>
                <Badge variant="cleared" className="text-[10px]">
                  Granted
                </Badge>
              </div>
            </div>

            <div className="rounded-lg border border-[rgba(11,60,120,0.08)] bg-white p-3.5 dark:border-[#1E3046] dark:bg-[#162436]">
              <div className="text-xs font-semibold text-[#002654] dark:text-white">
                Mental Health Assessments
              </div>
              <div className="mt-1 flex items-center justify-between">
                <span className="text-xs text-[#737781]">Specialist Clinic</span>
                <Badge variant="cleared" className="text-[10px]">
                  Granted
                </Badge>
              </div>
            </div>

            <div className="rounded-lg border border-[rgba(11,60,120,0.08)] bg-white p-3.5 dark:border-[#1E3046] dark:bg-[#162436]">
              <div className="text-xs font-semibold text-[#002654] dark:text-white">
                AI Inference Analytics
              </div>
              <div className="mt-1 flex items-center justify-between">
                <span className="text-xs text-[#737781]">Cognitive Engine</span>
                <Badge variant="cleared" className="text-[10px]">
                  Granular
                </Badge>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: FHIR Topology */}
      {activeTab === "fhir" && (
        <div className="mt-6 space-y-4">
          <div className="rounded-xl border border-[rgba(11,60,120,0.12)] bg-[#f7f9ff] p-4 dark:border-[#1E3046] dark:bg-[#162436]">
            <div className="flex items-center gap-2">
              <GitFork className="h-5 w-5 text-[#00A896]" />
              <span className="font-bold text-[#002654] dark:text-white">
                Federated Health Interoperability Node (FHIR R4)
              </span>
            </div>
            <p className="mt-2 text-xs text-[#434750] dark:text-[#CBD5E1]">
              Standardized clinical data structures mapped between provincial hospital
              networks, private diagnostic labs, and patient mobile nodes.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[rgba(11,60,120,0.08)] bg-white p-3.5 text-xs text-[#434750] dark:border-[#1E3046] dark:bg-[#111C2A] dark:text-[#CBD5E1]">
            <span className="font-mono font-semibold text-[#002654] dark:text-white">
              GET /v1/health/fhir/metadata
            </span>
            <Badge variant="tracking">Conformance Statement Verified</Badge>
          </div>
        </div>
      )}
    </div>
  );
}

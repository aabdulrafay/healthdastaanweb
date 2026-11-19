"use client";

import { useState } from "react";
import {
  Stethoscope,
  Bell,
  Save,
  CheckCircle2,
  Lock,
  Laptop,
  Smartphone,
  Clock,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";

export default function DoctorSettingsPage() {
  const [isSaved, setIsSaved] = useState(false);
  const [slotDuration, setSlotDuration] = useState("30");
  const [alertThreshold, setAlertThreshold] = useState("15");

  const handleSave = () => {
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="space-y-7">
      {/* Clinician Title Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#002654] dark:text-white">
              Practitioner Profile & Clinical Configuration
            </h1>
            <Badge variant="cleared">PMDC Verified</Badge>
          </div>
          <p className="mt-1 text-sm text-[#434750] dark:text-[#94A3B8]">
            Manage clinical credentials, telehealth availability, telemetry thresholds,
            and cryptographic keys.
          </p>
        </div>

        <Button onClick={handleSave} className="gap-2 font-bold shadow-xs">
          <Save className="h-4 w-4" />
          <span>Save Changes</span>
        </Button>
      </div>

      {isSaved && (
        <div className="flex items-center gap-2 rounded-xl border border-[#00A896]/30 bg-[#edfbf8] p-3 text-xs font-semibold text-[#006b5f] dark:bg-[#002654]/30 dark:text-[#0ED2B0]">
          <CheckCircle2 className="h-4 w-4 text-[#00A896]" />
          <span>Clinical preferences and practice settings have been synchronized.</span>
        </div>
      )}

      {/* Grid: 2 Columns */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Section 1: Professional Identity */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Stethoscope className="h-5 w-5 text-[#00A896]" />
                <CardTitle className="text-base font-bold text-[#002654] dark:text-white">
                  Professional Identity & Licensing
                </CardTitle>
              </div>
              <Badge variant="cleared">Active License</Badge>
            </div>
            <CardDescription className="text-xs">
              Credentials verified against national licensing and PMDC registries.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="doc-name">Full Legal Name</Label>
              <Input id="doc-name" defaultValue="Dr. Tariq Mahmood" readOnly />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="doc-pmdc">PMDC / License Registration</Label>
                <Input
                  id="doc-pmdc"
                  defaultValue="PMDC-84910-P"
                  readOnly
                  className="font-mono text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="doc-specialty">Primary Specialty</Label>
                <Input id="doc-specialty" defaultValue="Cardiology & Internal Medicine" />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="doc-quals">Qualifications & Fellowships</Label>
              <Input
                id="doc-quals"
                defaultValue="MBBS (KE), FCPS Cardiology, FACC (USA)"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="doc-affil">Primary Facility Affiliation</Label>
              <Input
                id="doc-affil"
                defaultValue="Lahore Central Teaching Hospital & Clinical Sciences"
              />
            </div>
          </CardContent>
        </Card>

        {/* Section 2: Clinical Practice & Telehealth */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-[#00875A]" />
              <CardTitle className="text-base font-bold text-[#002654] dark:text-white">
                Consultation & Station Configuration
              </CardTitle>
            </div>
            <CardDescription className="text-xs">
              Configure appointment intervals and virtual consultation rooms.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="slot-duration">Default Consultation Duration</Label>
              <select
                id="slot-duration"
                value={slotDuration}
                onChange={(e) => setSlotDuration(e.target.value)}
                className="w-full rounded-xl border border-[rgba(11,60,120,0.15)] bg-white px-3 py-2 text-xs font-semibold text-[#121d27] dark:border-[#1E3046] dark:bg-[#111C2A] dark:text-[#f1f5f9]"
              >
                <option value="15">15 minutes (Rapid review)</option>
                <option value="30">30 minutes (Standard consultation)</option>
                <option value="45">45 minutes (Comprehensive longitudinal review)</option>
                <option value="60">60 minutes (Psychiatric in-depth evaluation)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="telehealth-room">Dedicated Telehealth Room ID</Label>
              <Input
                id="telehealth-room"
                defaultValue="https://telehealth.healthdastaan.com/room/dr-tariq-mahmood"
                className="font-mono text-xs"
              />
            </div>

            <div className="rounded-xl border border-[rgba(11,60,120,0.08)] bg-[#f7f9ff] p-3 text-xs dark:border-[#1E3046] dark:bg-[#162232]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold text-[#002654] dark:text-white">
                    End-to-End Encrypted Telehealth
                  </p>
                  <p className="text-[11px] text-[#737781] dark:text-[#94A3B8]">
                    WebRTC audio/video streamed peer-to-peer with DTLS-SRTP encryption
                  </p>
                </div>
                <Badge variant="cleared">Enforced</Badge>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="digisign">Prescription Digital Signature Key</Label>
              <Input
                id="digisign"
                defaultValue="Ed25519-SHA512: 4a9f...e02c (Hardware Token Active)"
                readOnly
                className="font-mono text-xs text-[#00875A] dark:text-[#10B981]"
              />
            </div>
          </CardContent>
        </Card>

        {/* Section 3: Telemetry & Alert Triggers */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-[#b25e00] dark:text-[#ffb74d]" />
              <CardTitle className="text-base font-bold text-[#002654] dark:text-white">
                Mental Health Telemetry Triggers
              </CardTitle>
            </div>
            <CardDescription className="text-xs">
              Automated clinical dispatch when patient scores exceed safety boundaries.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="phq9-alert">Critical PHQ-9 Notification Cutoff</Label>
              <select
                id="phq9-alert"
                value={alertThreshold}
                onChange={(e) => setAlertThreshold(e.target.value)}
                className="w-full rounded-xl border border-[rgba(11,60,120,0.15)] bg-white px-3 py-2 text-xs font-semibold text-[#121d27] dark:border-[#1E3046] dark:bg-[#111C2A] dark:text-[#f1f5f9]"
              >
                <option value="10">Score &ge; 10 (Moderate tracking alert)</option>
                <option value="15">
                  Score &ge; 15 (Moderately Severe clinical alert)
                </option>
                <option value="20">
                  Score &ge; 20 (Severe Crisis immediate escalation)
                </option>
              </select>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-[#002654] dark:text-white">
                Urgent Escalation Dispatch Channels:
              </p>
              <div className="space-y-2 text-xs">
                <label className="flex items-center gap-2 text-[#434750] dark:text-[#94A3B8]">
                  <input
                    type="checkbox"
                    defaultChecked
                    className="rounded border-[#00A896] text-[#00A896]"
                  />
                  <span>SMS alert to registered phone (+92 300 1234567)</span>
                </label>
                <label className="flex items-center gap-2 text-[#434750] dark:text-[#94A3B8]">
                  <input
                    type="checkbox"
                    defaultChecked
                    className="rounded border-[#00A896] text-[#00A896]"
                  />
                  <span>Emergency email to doc.tariq@hospital.org</span>
                </label>
                <label className="flex items-center gap-2 text-[#434750] dark:text-[#94A3B8]">
                  <input
                    type="checkbox"
                    defaultChecked
                    className="rounded border-[#00A896] text-[#00A896]"
                  />
                  <span>In-app high-priority telemetry banner</span>
                </label>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Section 4: Security & Authentication */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-[#002654] dark:text-[#abc7fe]" />
              <CardTitle className="text-base font-bold text-[#002654] dark:text-white">
                Zero-Trust Security & Sessions
              </CardTitle>
            </div>
            <CardDescription className="text-xs">
              Active authentication sessions and cryptographic access controls.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between rounded-xl border border-[rgba(11,60,120,0.08)] bg-[#f7f9ff] p-3 text-xs dark:border-[#1E3046] dark:bg-[#162232]">
              <div>
                <p className="font-bold text-[#002654] dark:text-white">
                  Two-Factor Authentication (TOTP)
                </p>
                <p className="text-[11px] text-[#737781] dark:text-[#94A3B8]">
                  Hardware / Authenticator App OTP required on sign-in
                </p>
              </div>
              <Badge variant="cleared">Enabled</Badge>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-[#002654] dark:text-white">
                Active Devices:
              </p>
              <div className="space-y-2">
                <div className="flex items-center justify-between rounded-lg border border-[rgba(11,60,120,0.06)] p-2.5 text-xs dark:border-[#1E3046]">
                  <div className="flex items-center gap-2.5">
                    <Laptop className="h-4 w-4 text-[#00A896]" />
                    <div>
                      <p className="font-semibold text-[#121d27] dark:text-[#f1f5f9]">
                        Clinical Workstation (Current)
                      </p>
                      <p className="text-[10px] text-[#737781]">
                        Chrome on Windows • IP: 182.180.x.x • Lahore, PK
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-[10px]">
                    This Session
                  </Badge>
                </div>

                <div className="flex items-center justify-between rounded-lg border border-[rgba(11,60,120,0.06)] p-2.5 text-xs dark:border-[#1E3046]">
                  <div className="flex items-center gap-2.5">
                    <Smartphone className="h-4 w-4 text-[#737781]" />
                    <div>
                      <p className="font-semibold text-[#121d27] dark:text-[#f1f5f9]">
                        Hospital iPhone 15 Pro
                      </p>
                      <p className="text-[10px] text-[#737781]">
                        HealthDastaan Mobile • Last active 4 hrs ago
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 text-[11px] text-[#BA1A1A]"
                  >
                    Revoke
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

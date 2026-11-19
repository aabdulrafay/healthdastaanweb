"use client";

import { useState } from "react";
import {
  Calendar as CalendarIcon,
  Clock,
  Video,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Filter,
  Plus,
  Stethoscope,
  ExternalLink,
  MapPin,
  CalendarCheck2,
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

interface ConsultationSlot {
  id: string;
  patientId: string;
  patientName: string;
  timeSlot: string;
  duration: string;
  type: "telehealth" | "in-person";
  chiefComplaint: string;
  consentStatus: "verified" | "pending";
  recordLinked: boolean;
  notes?: string;
  roomLink?: string;
}

export default function DoctorSchedulePage() {
  const [filterType, setFilterType] = useState<"all" | "telehealth" | "in-person">("all");
  const selectedDate = "Today, Wednesday, Nov 19";

  const consultations: ConsultationSlot[] = [
    {
      id: "APT-1001",
      patientId: "PT-9014",
      patientName: "Tariq Mahmood",
      timeSlot: "09:00 - 09:30 AM",
      duration: "30 min",
      type: "in-person",
      chiefComplaint: "Cardiovascular hypertension quarterly review & ECG assessment",
      consentStatus: "verified",
      recordLinked: true,
      notes: "Previous vitals stable at 124/82 mmHg. Reviewing ACE inhibitor dosage.",
    },
    {
      id: "APT-1002",
      patientId: "PT-8842",
      patientName: "Zainab Fatima",
      timeSlot: "10:15 - 10:45 AM",
      duration: "30 min",
      type: "telehealth",
      chiefComplaint: "Longitudinal mental equilibrium follow-up (GAD-7: 3)",
      consentStatus: "verified",
      recordLinked: true,
      roomLink: "https://telehealth.healthdastaan.com/room/hd-th-8842",
      notes: "Patient reported improved sleep hygiene; reviewing therapeutic goals.",
    },
    {
      id: "APT-1003",
      patientId: "PT-7719",
      patientName: "Bilal Ahmed",
      timeSlot: "11:30 - 12:00 PM",
      duration: "30 min",
      type: "in-person",
      chiefComplaint: "Type-2 diabetes glycemic tracking & routine biochemical panel",
      consentStatus: "verified",
      recordLinked: true,
      notes: "HbA1c target 6.8%. Fasting glucose trend attached in health record.",
    },
    {
      id: "APT-1004",
      patientId: "PT-6302",
      patientName: "Ayesha Khan",
      timeSlot: "02:00 - 02:30 PM",
      duration: "30 min",
      type: "telehealth",
      chiefComplaint: "Post-surgical orthopedic rehabilitation remote check-in",
      consentStatus: "verified",
      recordLinked: true,
      roomLink: "https://telehealth.healthdastaan.com/room/hd-th-6302",
      notes: "Range of motion evaluation and physical therapy protocol review.",
    },
    {
      id: "APT-1005",
      patientId: "PT-5120",
      patientName: "Rashid Minhas",
      timeSlot: "03:15 - 03:45 PM",
      duration: "30 min",
      type: "in-person",
      chiefComplaint: "Respiratory allergy exacerbation and peak flow measurement",
      consentStatus: "verified",
      recordLinked: false,
      notes: "Needs spirometry verification and inhaler technique assessment.",
    },
  ];

  const filteredConsultations = consultations.filter((apt) => {
    if (filterType === "all") return true;
    return apt.type === filterType;
  });

  return (
    <div className="space-y-7">
      {/* Clinician Title Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#002654] dark:text-white">
              Clinical Appointments & Telehealth
            </h1>
            <Badge variant="cleared">Schedule Active</Badge>
          </div>
          <p className="mt-1 text-sm text-[#434750] dark:text-[#94A3B8]">
            Manage daily consultation slots, launch secure telehealth sessions, and verify
            patient consent.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-1.5 font-semibold">
            <CalendarCheck2 className="h-4 w-4 text-[#00A896]" />
            <span>Sync with EHR</span>
          </Button>
          <Button size="sm" className="gap-1.5 font-semibold">
            <Plus className="h-4 w-4" />
            <span>Book Appointment</span>
          </Button>
        </div>
      </div>

      {/* Schedule KPI Overview */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card telemetryAccent="cleared">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-bold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
              Total Today
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[rgba(0,135,90,0.1)] text-[#00875A] dark:text-[#10B981]">
              <CalendarIcon className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-[#002654] dark:text-white">
              {consultations.length}
            </div>
            <div className="mt-1 text-xs text-[#00875A] dark:text-[#10B981]">
              <span>5 confirmed slots</span>
            </div>
          </CardContent>
        </Card>

        <Card telemetryAccent="monitoring">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-bold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
              Telehealth Virtual
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[rgba(0,168,150,0.12)] text-[#00A896] dark:text-[#0ED2B0]">
              <Video className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-[#002654] dark:text-white">
              2
            </div>
            <div className="mt-1 text-xs text-[#006b5f] dark:text-[#0ED2B0]">
              <span>Encrypted live rooms ready</span>
            </div>
          </CardContent>
        </Card>

        <Card telemetryAccent="attention">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-bold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
              In-Clinic Physical
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#002654]/10 text-[#002654] dark:bg-white/10 dark:text-white">
              <MapPin className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-[#002654] dark:text-white">
              3
            </div>
            <div className="mt-1 text-xs text-[#434750] dark:text-[#94A3B8]">
              <span>Station Consulting Room 3B</span>
            </div>
          </CardContent>
        </Card>

        <Card telemetryAccent="cleared">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-bold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
              FHIR Consent Rate
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[rgba(0,135,90,0.1)] text-[#00875A] dark:text-[#10B981]">
              <ShieldCheck className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-[#002654] dark:text-white">
              100%
            </div>
            <div className="mt-1 text-xs text-[#00875A] dark:text-[#10B981]">
              <span>Zero-knowledge tokens active</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Date Navigation & View Filters */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[rgba(11,60,120,0.1)] bg-white p-4 sm:flex-row sm:items-center dark:border-[#1E3046] dark:bg-[#111C2A]">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm font-bold text-[#002654] dark:text-white">
              {selectedDate}
            </span>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          <Badge variant="outline" className="text-xs">
            Clinical Working Day
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-[#737781]" />
          <span className="text-xs font-semibold text-[#737781]">Filter by:</span>
          <div className="inline-flex rounded-lg bg-[#f0f4f9] p-0.5 dark:bg-[#1E3046]">
            <button
              onClick={() => setFilterType("all")}
              className={`rounded-md px-3 py-1 text-xs font-bold transition-colors ${
                filterType === "all"
                  ? "bg-[#002654] text-white shadow-xs dark:bg-[#00A896]"
                  : "text-[#434750] hover:text-[#002654] dark:text-[#94A3B8] dark:hover:text-white"
              }`}
            >
              All ({consultations.length})
            </button>
            <button
              onClick={() => setFilterType("in-person")}
              className={`rounded-md px-3 py-1 text-xs font-bold transition-colors ${
                filterType === "in-person"
                  ? "bg-[#002654] text-white shadow-xs dark:bg-[#00A896]"
                  : "text-[#434750] hover:text-[#002654] dark:text-[#94A3B8] dark:hover:text-white"
              }`}
            >
              In-Clinic (3)
            </button>
            <button
              onClick={() => setFilterType("telehealth")}
              className={`rounded-md px-3 py-1 text-xs font-bold transition-colors ${
                filterType === "telehealth"
                  ? "bg-[#002654] text-white shadow-xs dark:bg-[#00A896]"
                  : "text-[#434750] hover:text-[#002654] dark:text-[#94A3B8] dark:hover:text-white"
              }`}
            >
              Telehealth (2)
            </button>
          </div>
        </div>
      </div>

      {/* Consultations List */}
      <div className="space-y-4">
        {filteredConsultations.map((apt) => (
          <Card
            key={apt.id}
            telemetryAccent={apt.type === "telehealth" ? "monitoring" : "cleared"}
            className="transition-all hover:border-[#00A896]/40 hover:shadow-md"
          >
            <CardContent className="p-5">
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                {/* Left: Time and Patient Info */}
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-[#e4effd] text-[#002654] dark:bg-[#1E3046] dark:text-[#0ED2B0]">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-extrabold text-[#002654] dark:text-white">
                        {apt.timeSlot}
                      </span>
                      <Badge
                        variant={apt.type === "telehealth" ? "tracking" : "secondary"}
                        className="text-[11px]"
                      >
                        {apt.type === "telehealth" ? (
                          <span className="flex items-center gap-1">
                            <Video className="h-3 w-3" /> Telehealth Session
                          </span>
                        ) : (
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" /> In-Clinic Physical
                          </span>
                        )}
                      </Badge>
                      <Badge variant="cleared" className="text-[11px]">
                        <ShieldCheck className="h-3 w-3" /> Consent Verified
                      </Badge>
                    </div>

                    <div className="mt-1 flex items-center gap-2">
                      <span className="text-sm font-bold text-[#121d27] dark:text-[#f1f5f9]">
                        {apt.patientName}
                      </span>
                      <span className="font-mono text-xs text-[#737781] dark:text-[#94A3B8]">
                        ({apt.patientId})
                      </span>
                      <span className="text-xs text-[#737781]">•</span>
                      <span className="text-xs text-[#737781]">{apt.duration}</span>
                    </div>

                    <p className="mt-1 text-xs text-[#434750] dark:text-[#94A3B8]">
                      <span className="font-semibold text-[#002654] dark:text-white">
                        Chief Complaint:
                      </span>{" "}
                      {apt.chiefComplaint}
                    </p>

                    {apt.notes && (
                      <p className="mt-1 text-[11px] text-[#737781] italic dark:text-[#94A3B8]">
                        Note: {apt.notes}
                      </p>
                    )}
                  </div>
                </div>

                {/* Right: Actions */}
                <div className="flex flex-wrap items-center gap-2.5 lg:self-center">
                  {apt.type === "telehealth" && apt.roomLink ? (
                    <a
                      href={apt.roomLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#00A896] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#00875A]"
                    >
                      <Video className="h-3.5 w-3.5" />
                      <span>Launch Telehealth Room</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : (
                    <Button size="sm" variant="outline" className="gap-1.5 font-semibold">
                      <Stethoscope className="h-3.5 w-3.5 text-[#00875A]" />
                      <span>Start Consultation</span>
                    </Button>
                  )}
                  <Button size="sm" variant="ghost" className="font-semibold">
                    View Chart
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Office Hours & Availability Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-bold text-[#002654] dark:text-white">
            Clinical Office Hours & Booking Policy
          </CardTitle>
          <CardDescription className="text-xs">
            Appointments conform strictly to the FHIR R4 Encounter schema and respect
            patient-controlled cryptographic consent scopes.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-xs text-[#434750] dark:text-[#94A3B8]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(11,60,120,0.06)] pb-2 dark:border-[#1E3046]">
            <span className="font-semibold">Active Weekly Schedule:</span>
            <span>Monday – Friday (09:00 AM – 05:00 PM PKT)</span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(11,60,120,0.06)] pb-2 dark:border-[#1E3046]">
            <span className="font-semibold">Consultation Duration:</span>
            <span>
              Standard 30-minute clinical intervals with 5-minute telemetry buffer
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold">Emergency Escalations:</span>
            <span className="text-[#00875A] dark:text-[#10B981]">
              Critical psychiatric crises routed immediately via 24/7 hotline triage
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

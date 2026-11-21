"use client";

import { useState } from "react";
import {
  Users2,
  Search,
  UserPlus,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Mail,
  Lock,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

interface StaffMember {
  id: string;
  name: string;
  licenseNumber: string;
  department:
    "Cardiology" | "Psychiatry" | "General Medicine" | "Emergency" | "Pathology";
  role: string;
  email: string;
  phone: string;
  status: "active" | "pending";
  fhirScope: "Full Longitudinal" | "Department Scope" | "Emergency Only";
  activePatients: number;
}

export default function OrganizationStaffPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDept, setSelectedDept] = useState<string>("all");
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteSuccess, setInviteSuccess] = useState(false);

  const staffMembers: StaffMember[] = [
    {
      id: "STF-101",
      name: "Dr. Tariq Mahmood",
      licenseNumber: "PMDC-84910-P",
      department: "Cardiology",
      role: "Head of Cardiovascular Sciences",
      email: "t.mahmood@hospital.org",
      phone: "+92 300 8491001",
      status: "active",
      fhirScope: "Full Longitudinal",
      activePatients: 18,
    },
    {
      id: "STF-102",
      name: "Dr. Zainab Fatima",
      licenseNumber: "PMDC-92144-P",
      department: "Psychiatry",
      role: "Lead Clinical Neuropsychiatrist",
      email: "z.fatima@hospital.org",
      phone: "+92 300 9214402",
      status: "active",
      fhirScope: "Full Longitudinal",
      activePatients: 24,
    },
    {
      id: "STF-103",
      name: "Dr. Bilal Ahmed",
      licenseNumber: "PMDC-76319-P",
      department: "General Medicine",
      role: "Senior Consultant Internist",
      email: "b.ahmed@hospital.org",
      phone: "+92 300 7631903",
      status: "active",
      fhirScope: "Full Longitudinal",
      activePatients: 31,
    },
    {
      id: "STF-104",
      name: "Dr. Ayesha Khan",
      licenseNumber: "PMDC-64012-P",
      department: "Emergency",
      role: "Attending Emergency Physician",
      email: "a.khan@hospital.org",
      phone: "+92 300 6401204",
      status: "active",
      fhirScope: "Emergency Only",
      activePatients: 12,
    },
    {
      id: "STF-105",
      name: "Dr. Rashid Minhas",
      licenseNumber: "PMDC-55198-P",
      department: "Pathology",
      role: "Diagnostic Pathologist & Lab Lead",
      email: "r.minhas@hospital.org",
      phone: "+92 300 5519805",
      status: "active",
      fhirScope: "Department Scope",
      activePatients: 45,
    },
    {
      id: "STF-106",
      name: "Dr. Maryam Siddiqui",
      licenseNumber: "PMDC-98721-P",
      department: "Psychiatry",
      role: "Clinical Psychologist Resident",
      email: "m.siddiqui@hospital.org",
      phone: "+92 300 9872106",
      status: "pending",
      fhirScope: "Department Scope",
      activePatients: 4,
    },
  ];

  const filteredStaff = staffMembers.filter((staff) => {
    const matchesDept = selectedDept === "all" || staff.department === selectedDept;
    const matchesSearch =
      staff.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      staff.licenseNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      staff.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      staff.role.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesDept && matchesSearch;
  });

  const handleSendInvite = (e: React.FormEvent) => {
    e.preventDefault();
    setInviteSuccess(true);
    setTimeout(() => {
      setInviteSuccess(false);
      setInviteModalOpen(false);
    }, 2000);
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#002654] dark:text-white">
              Clinicians & Medical Staff Directory
            </h1>
            <Badge variant="cleared">42 Credentialed</Badge>
          </div>
          <p className="mt-1 text-sm text-[#434750] dark:text-[#94A3B8]">
            Manage clinician credentials, assign department roles, and control FHIR data
            access scopes.
          </p>
        </div>

        <Button
          onClick={() => setInviteModalOpen(true)}
          className="gap-2 font-bold shadow-xs"
        >
          <UserPlus className="h-4 w-4" />
          <span>Credential New Clinician</span>
        </Button>
      </div>

      {/* KPI Overview */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card telemetryAccent="cleared">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-bold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
              Total Clinicians
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[rgba(0,135,90,0.1)] text-[#00875A] dark:text-[#10B981]">
              <Users2 className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-[#002654] dark:text-white">
              42
            </div>
            <div className="mt-1 text-xs text-[#00875A] dark:text-[#10B981]">
              <span>Across 6 clinical departments</span>
            </div>
          </CardContent>
        </Card>

        <Card telemetryAccent="monitoring">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-bold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
              PMDC Verified
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[rgba(0,168,150,0.12)] text-[#00A896] dark:text-[#0ED2B0]">
              <ShieldCheck className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-[#002654] dark:text-white">
              40
            </div>
            <div className="mt-1 text-xs text-[#006b5f] dark:text-[#0ED2B0]">
              <span>95.2% verified status</span>
            </div>
          </CardContent>
        </Card>

        <Card telemetryAccent="attention">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-bold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
              Pending Credentials
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#002654]/10 text-[#002654] dark:bg-white/10 dark:text-white">
              <AlertTriangle className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-[#002654] dark:text-white">
              2
            </div>
            <div className="mt-1 text-xs text-[#434750] dark:text-[#94A3B8]">
              <span>Awaiting licensing verification</span>
            </div>
          </CardContent>
        </Card>

        <Card telemetryAccent="cleared">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-bold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
              Full Longitudinal Scope
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[rgba(0,135,90,0.1)] text-[#00875A] dark:text-[#10B981]">
              <Lock className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-[#002654] dark:text-white">
              32
            </div>
            <div className="mt-1 text-xs text-[#00875A] dark:text-[#10B981]">
              <span>Authorized attending staff</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="space-y-3 rounded-2xl border border-[rgba(11,60,120,0.1)] bg-white p-4 dark:border-[#1E3046] dark:bg-[#111C2A]">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="relative w-full max-w-md">
            <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#737781]" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search staff by name, PMDC ID, or role..."
              className="pl-9 text-xs"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <button
              onClick={() => setSelectedDept("all")}
              className={`rounded-lg px-3 py-1.5 font-bold transition-colors ${
                selectedDept === "all"
                  ? "bg-[#002654] text-white shadow-xs dark:bg-[#00A896]"
                  : "bg-[#f0f4f9] text-[#434750] hover:text-[#002654] dark:bg-[#1E3046] dark:text-[#94A3B8]"
              }`}
            >
              All Departments
            </button>
            <button
              onClick={() => setSelectedDept("Cardiology")}
              className={`rounded-lg px-3 py-1.5 font-bold transition-colors ${
                selectedDept === "Cardiology"
                  ? "bg-[#002654] text-white shadow-xs dark:bg-[#00A896]"
                  : "bg-[#f0f4f9] text-[#434750] hover:text-[#002654] dark:bg-[#1E3046] dark:text-[#94A3B8]"
              }`}
            >
              Cardiology
            </button>
            <button
              onClick={() => setSelectedDept("Psychiatry")}
              className={`rounded-lg px-3 py-1.5 font-bold transition-colors ${
                selectedDept === "Psychiatry"
                  ? "bg-[#002654] text-white shadow-xs dark:bg-[#00A896]"
                  : "bg-[#f0f4f9] text-[#434750] hover:text-[#002654] dark:bg-[#1E3046] dark:text-[#94A3B8]"
              }`}
            >
              Psychiatry
            </button>
            <button
              onClick={() => setSelectedDept("General Medicine")}
              className={`rounded-lg px-3 py-1.5 font-bold transition-colors ${
                selectedDept === "General Medicine"
                  ? "bg-[#002654] text-white shadow-xs dark:bg-[#00A896]"
                  : "bg-[#f0f4f9] text-[#434750] hover:text-[#002654] dark:bg-[#1E3046] dark:text-[#94A3B8]"
              }`}
            >
              General Medicine
            </button>
            <button
              onClick={() => setSelectedDept("Emergency")}
              className={`rounded-lg px-3 py-1.5 font-bold transition-colors ${
                selectedDept === "Emergency"
                  ? "bg-[#002654] text-white shadow-xs dark:bg-[#00A896]"
                  : "bg-[#f0f4f9] text-[#434750] hover:text-[#002654] dark:bg-[#1E3046] dark:text-[#94A3B8]"
              }`}
            >
              Emergency
            </button>
          </div>
        </div>
      </div>

      {/* Staff Members List */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {filteredStaff.map((staff) => (
          <Card
            key={staff.id}
            telemetryAccent={staff.status === "active" ? "cleared" : "attention"}
            className="transition-all hover:border-[#00A896]/40 hover:shadow-md"
          >
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#e4effd] font-bold text-[#002654] dark:bg-[#1E3046] dark:text-[#0ED2B0]">
                    {staff.name
                      .split(" ")
                      .slice(1)
                      .map((n) => n[0])
                      .join("")}
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-[#002654] dark:text-white">
                      {staff.name}
                    </h3>
                    <p className="text-xs font-semibold text-[#00A896]">{staff.role}</p>
                    <div className="mt-1 flex items-center gap-2 text-[11px] text-[#737781] dark:text-[#94A3B8]">
                      <span className="font-mono font-semibold">
                        {staff.licenseNumber}
                      </span>
                      <span>•</span>
                      <span>{staff.department}</span>
                    </div>
                  </div>
                </div>

                <Badge variant={staff.status === "active" ? "cleared" : "tracking"}>
                  {staff.status === "active" ? "Verified" : "Pending"}
                </Badge>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-[#f7f9ff] p-3 text-xs dark:bg-[#162232]">
                <div>
                  <span className="text-[11px] text-[#737781] dark:text-[#94A3B8]">
                    FHIR Access Scope:
                  </span>
                  <p className="font-semibold text-[#002654] dark:text-white">
                    {staff.fhirScope}
                  </p>
                </div>
                <div>
                  <span className="text-[11px] text-[#737781] dark:text-[#94A3B8]">
                    Active In-Care Patients:
                  </span>
                  <p className="font-semibold text-[#00875A] dark:text-[#10B981]">
                    {staff.activePatients} patients
                  </p>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between text-xs text-[#737781] dark:text-[#94A3B8]">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <Mail className="h-3 w-3" /> {staff.email}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Button variant="ghost" size="sm" className="h-7 text-xs font-semibold">
                    Edit Scopes
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Invite Modal */}
      {inviteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="shadow-clinical-3 w-full max-w-lg rounded-3xl border border-[rgba(11,60,120,0.15)] bg-white p-6 dark:border-[#1E3046] dark:bg-[#111C2A]">
            <div className="flex items-center justify-between border-b border-[rgba(11,60,120,0.08)] pb-3 dark:border-[#1E3046]">
              <h3 className="text-base font-extrabold text-[#002654] dark:text-white">
                Credential New Practitioner
              </h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setInviteModalOpen(false)}
                className="font-bold"
              >
                Close
              </Button>
            </div>

            {inviteSuccess ? (
              <div className="my-6 flex flex-col items-center justify-center text-center">
                <CheckCircle2 className="h-12 w-12 text-[#00875A]" />
                <h4 className="mt-3 text-base font-bold text-[#002654] dark:text-white">
                  Practitioner Invitation Dispatched
                </h4>
                <p className="mt-1 text-xs text-[#737781]">
                  An onboarding invitation with PMDC verification link has been sent.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSendInvite} className="mt-4 space-y-3.5">
                <div className="space-y-1">
                  <Label htmlFor="inv-name">Practitioner Legal Name</Label>
                  <Input id="inv-name" required placeholder="e.g. Dr. Asad Rehman" />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <Label htmlFor="inv-pmdc">PMDC License #</Label>
                    <Input id="inv-pmdc" required placeholder="PMDC-XXXXX-P" />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="inv-dept">Department</Label>
                    <select
                      id="inv-dept"
                      className="w-full rounded-xl border border-[rgba(11,60,120,0.15)] bg-white px-3 py-2 text-xs font-semibold dark:border-[#1E3046] dark:bg-[#111C2A]"
                    >
                      <option>Cardiology</option>
                      <option>Psychiatry</option>
                      <option>General Medicine</option>
                      <option>Emergency</option>
                      <option>Pathology</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <Label htmlFor="inv-email">Official Facility Email</Label>
                  <Input
                    id="inv-email"
                    type="email"
                    required
                    placeholder="practitioner@hospital.org"
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="inv-scope">Assigned FHIR Scope</Label>
                  <select
                    id="inv-scope"
                    className="w-full rounded-xl border border-[rgba(11,60,120,0.15)] bg-white px-3 py-2 text-xs font-semibold dark:border-[#1E3046] dark:bg-[#111C2A]"
                  >
                    <option>Full Longitudinal Records</option>
                    <option>Department Scope Only</option>
                    <option>Emergency Access Triage</option>
                  </select>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setInviteModalOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" className="font-bold">
                    Issue Credential Invitation
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

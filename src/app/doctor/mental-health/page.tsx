"use client";

import { BrainCircuit, Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function DoctorMentalHealthPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#002654] dark:text-white">
              Mental Health &amp; Cognitive Assessments
            </h1>
            <Badge variant="secondary">Consent-Governed</Badge>
          </div>
          <p className="mt-1 text-sm text-[#434750] dark:text-[#94A3B8]">
            PHQ-9 and GAD-7 longitudinal assessments shared with explicit mental-health
            patient consent.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <BrainCircuit className="h-5 w-5 text-[#00A896]" />
            <CardTitle className="text-base font-bold text-[#002654] dark:text-white">
              No Mental Health Assessments Shared Yet
            </CardTitle>
          </div>
          <CardDescription className="text-xs">
            Clinician mental-health screening feeds require live backend PHQ-9/GAD-7 API
            activation and explicit patient mental-health consent grants.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex items-center gap-2 text-xs text-[#434750] dark:text-[#94A3B8]">
          <Lock className="h-4 w-4 text-[#00875A]" />
          <span>No synthetic assessment data is displayed in production workspaces.</span>
        </CardContent>
      </Card>
    </div>
  );
}

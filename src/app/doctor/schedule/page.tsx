"use client";

import { CalendarCheck2, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function DoctorSchedulePage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#002654] dark:text-white">
              Clinical Schedule &amp; Appointments
            </h1>
            <Badge variant="secondary">Phase 2 Rollout</Badge>
          </div>
          <p className="mt-1 text-sm text-[#434750] dark:text-[#94A3B8]">
            Verified consultation slots and telehealth appointment management.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <CalendarCheck2 className="h-5 w-5 text-[#00A896]" />
            <CardTitle className="text-base font-bold text-[#002654] dark:text-white">
              No Scheduled Consultations
            </CardTitle>
          </div>
          <CardDescription className="text-xs">
            Live scheduling endpoints are being integrated with the Appointments service.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-xs text-[#434750] dark:text-[#94A3B8]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#00875A]" />
            <span>
              Only live, consent-verified patient appointments will appear once booked.
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

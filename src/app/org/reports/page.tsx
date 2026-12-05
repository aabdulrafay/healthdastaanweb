"use client";

import { BarChart3, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function OrganizationReportsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#002654] dark:text-white">
          Facility Analytics &amp; Reports
        </h1>
        <Badge variant="outline">Coming Soon</Badge>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base font-bold">
            <BarChart3 className="h-5 w-5 text-[#006b5f]" />
            Reporting Endpoint Pending
          </CardTitle>
        </CardHeader>
        <CardContent className="flex items-start gap-3 text-sm text-[#434750] dark:text-[#94A3B8]">
          <Clock className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <p>
            Coming soon: Facility telemetry and consent audit exports will be connected
            once the backend analytics endpoint is published in{" "}
            <code className="font-mono text-xs">API_CATALOGUE.md</code>.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

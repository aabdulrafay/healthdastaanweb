"use client";

import { useEffect, useState } from "react";
import { Building2, Clock, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { doctorService } from "@/features/doctor/doctor-service";
import type { AuthUserDto } from "@/features/auth/auth-contracts";

export default function OrganizationSettingsPage() {
  const [user, setUser] = useState<AuthUserDto | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    doctorService
      .getProfile()
      .then((me) => setUser(me))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const primaryOrg = user?.organizations?.[0];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#002654] dark:text-white">
          Facility Settings
        </h1>
        <Badge variant="outline">Coming Soon</Badge>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base font-bold">
            <Building2 className="h-5 w-5 text-[#006b5f]" />
            Verified Organization Identity
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          {loading ? (
            <p className="text-[#737781]">Loading organization details...</p>
          ) : primaryOrg ? (
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-[#002654] dark:text-white">
                <span>{primaryOrg.name}</span>
                <Badge variant={primaryOrg.status === "verified" ? "cleared" : "warning"}>
                  <ShieldCheck className="mr-1 h-3 w-3" />
                  {primaryOrg.status}
                </Badge>
              </div>
              <p className="text-xs text-[#434750]">
                Organization ID: <code className="font-mono">{primaryOrg.id}</code> •
                Role: <strong>{primaryOrg.role}</strong>
              </p>
            </div>
          ) : (
            <p className="text-xs text-[#737781]">No organization profile found.</p>
          )}

          <div className="mt-4 flex items-start gap-2 rounded-lg border border-dashed p-3 text-xs text-[#434750]">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <span>
              Coming soon: Organization profile editing will be enabled when{" "}
              <code className="font-mono">PATCH /v1/organizations/me</code> is available
              on the backend.
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

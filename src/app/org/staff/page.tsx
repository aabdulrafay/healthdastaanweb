"use client";

import { useEffect, useState } from "react";
import { Users2, Building2, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { doctorService } from "@/features/doctor/doctor-service";
import type { AuthUserDto } from "@/features/auth/auth-contracts";
import { authService } from "@/features/auth/auth-service";

export default function OrganizationStaffPage() {
  const [user, setUser] = useState<AuthUserDto | null>(() =>
    authService.getStoredUser() ?? null
  );

  useEffect(() => {
    void doctorService
      .getProfile()
      .then((me) => setUser(me))
      .catch(() => {});
  }, []);

  const orgs = user?.organizations ?? [];

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-extrabold tracking-tight text-[#002654] dark:text-white">
            Organization Memberships &amp; Staff
          </h1>
          <Badge variant="primary">{orgs.length} Linked</Badge>
        </div>
        <p className="mt-1 text-sm text-[#434750] dark:text-[#94A3B8]">
          Active verified facility memberships linked to your account.
        </p>
      </div>

      {orgs.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Users2 className="mb-3 h-8 w-8 text-[#00A896]" />
            <p className="text-sm font-bold text-[#002654] dark:text-white">
              No verified organization memberships found
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {orgs.map((org) => (
            <Card key={org.id}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-[#00A896]" />
                  <CardTitle className="text-base font-bold text-[#002654] dark:text-white">
                    {org.name}
                  </CardTitle>
                </div>
                <Badge
                  variant={org.status === "verified" ? "cleared" : "warning"}
                >
                  {org.status}
                </Badge>
              </CardHeader>
              <CardContent className="space-y-1 text-xs text-[#737781]">
                <div>Facility Type: {org.typeCode || "organization"}</div>
                <div className="inline-flex items-center gap-1 text-[#00875A]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Your Role: {org.role}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

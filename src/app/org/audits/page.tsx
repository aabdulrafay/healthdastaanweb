"use client";

import { useEffect, useState } from "react";
import { ShieldCheck, RefreshCw, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { doctorService, ReceivedConsentItem } from "@/features/doctor/doctor-service";
import { authService } from "@/features/auth/auth-service";
import { getUserFacingErrorMessage } from "@/lib/api-client";

export default function OrganizationAuditsPage() {
  const [consents, setConsents] = useState<ReceivedConsentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOrgConsents = async () => {
    setLoading(true);
    setError(null);
    try {
      const me = await doctorService.getProfile();
      const verifiedOrg = me.organizations?.find((o) => o.status === "verified");
      if (!verifiedOrg) {
        setConsents([]);
        return;
      }
      const res = await doctorService.getReceivedConsents({
        organizationId: verifiedOrg.id,
        limit: 50,
      });
      setConsents(Array.isArray(res?.items) ? res.items : []);
    } catch (err) {
      const fallbackOrgId = authService
        .getStoredUser()
        ?.organizations?.find((o) => o.status === "verified")?.id;
      if (!fallbackOrgId) {
        setConsents([]);
      } else {
        setError(
          getUserFacingErrorMessage(
            err,
            "Unable to load facility consent governance records."
          )
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    doctorService
      .getProfile()
      .then(async (me) => {
        const verifiedOrg = me.organizations?.find((o) => o.status === "verified");
        if (!verifiedOrg) return [];
        const res = await doctorService.getReceivedConsents({
          organizationId: verifiedOrg.id,
          limit: 50,
        });
        return Array.isArray(res?.items) ? res.items : [];
      })
      .then((items) => {
        if (!active) return;
        setError(null);
        setConsents(items);
      })
      .catch((err) => {
        if (!active) return;
        const fallbackOrgId = authService
          .getStoredUser()
          ?.organizations?.find((o) => o.status === "verified")?.id;
        if (!fallbackOrgId) {
          setConsents([]);
        } else {
          setError(
            getUserFacingErrorMessage(
              err,
              "Unable to load facility consent governance records."
            )
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#002654] dark:text-white">
              Organization Consent Governance Log
            </h1>
            <Badge variant="cleared">Live Consent Registry</Badge>
          </div>
          <p className="mt-1 text-sm text-[#434750] dark:text-[#94A3B8]">
            Patient consents explicitly granted to your verified healthcare facility.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => void loadOrgConsents()}
          disabled={loading}
          className="gap-1.5"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-300 bg-red-50 p-3 text-xs font-medium text-[#BA1A1A] dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-[#737781]">
            Loading facility consent records...
          </CardContent>
        </Card>
      ) : consents.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <ShieldCheck className="mb-3 h-8 w-8 text-[#00A896]" />
            <p className="text-sm font-bold text-[#002654] dark:text-white">
              No facility consent grants recorded yet
            </p>
            <p className="mt-1 max-w-md text-xs text-[#737781] dark:text-[#94A3B8]">
              Patient-granted organization consents appear here in real time.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {consents.map((c) => (
            <Card key={c.id}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-bold text-[#002654] dark:text-white">
                  {[c.patient?.givenName, c.patient?.familyName]
                    .filter(Boolean)
                    .join(" ") || c.patientId}
                </CardTitle>
                <Badge variant={c.status === "active" ? "cleared" : "secondary"}>
                  {c.status}
                </Badge>
              </CardHeader>
              <CardContent className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#737781]">
                <span>
                  Scope: {c.dataType} • Purpose: {c.purpose}
                </span>
                <span>Expires: {new Date(c.periodEnd).toLocaleDateString()}</span>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

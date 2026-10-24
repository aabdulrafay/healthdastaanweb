import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShieldAlert, Server, Activity, Database, Lock } from "lucide-react";

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--on-surface)]">
          Platform Administration Dashboard Placeholder
        </h1>
        <p className="mt-1 text-sm text-[var(--on-surface-variant)]">
          Superadmin console for platform oversight, security audits, and cluster health
          monitoring.
        </p>
      </div>

      <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4.5 dark:border-amber-500/20 dark:bg-amber-950/20">
        <div className="flex items-start gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/20 text-amber-600 dark:text-amber-400">
            <Lock className="h-4 w-4" />
          </div>
          <div className="text-xs text-amber-950 dark:text-amber-200">
            <strong className="mb-0.5 block font-bold">
              Two-Step Login Placeholder:
            </strong>
            Full platform administration privileges will require mandatory Multi-Factor
            Authentication (MFA / 2FA via TOTP or WebAuthn) in production. Current layout
            check uses the mock_role cookie for rapid prototype testing.
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card accent="monitoring">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-label-md tracking-wider text-[var(--outline)] uppercase">
              Registered Orgs
            </CardTitle>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#00a896]/10 text-[#006b5f]">
              <Server className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-extrabold text-[var(--on-surface)]">8</div>
            <p className="mt-1 text-xs text-[var(--on-surface-variant)]">
              Clinics &amp; Hospitals
            </p>
          </CardContent>
        </Card>

        <Card accent="attention">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-label-md tracking-wider text-[var(--outline)] uppercase">
              Active Practitioners
            </CardTitle>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#002654]/10 text-[#002654]">
              <ShieldAlert className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-extrabold text-[var(--on-surface)]">124</div>
            <p className="mt-1 text-xs text-[var(--on-surface-variant)]">
              Across all institutions
            </p>
          </CardContent>
        </Card>

        <Card accent="cleared">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-label-md tracking-wider text-[var(--outline)] uppercase">
              Database Node
            </CardTitle>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#00875a]/10 text-[#00875a]">
              <Database className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-extrabold text-[var(--on-surface)]">
              Primary
            </div>
            <p className="mt-1 text-xs text-[var(--on-surface-variant)]">
              Cluster connected (Postgres 16)
            </p>
          </CardContent>
        </Card>

        <Card accent="cleared">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-label-md tracking-wider text-[var(--outline)] uppercase">
              API Health
            </CardTitle>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#00875a]/10 text-[#00875a]">
              <Activity className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-extrabold text-[var(--on-surface)]">100%</div>
            <p className="mt-1 text-xs text-[var(--on-surface-variant)]">
              See /status for live probe
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-bold text-[var(--on-surface)]">
              System Audit Stream (Placeholder)
            </CardTitle>
            <Badge variant="outline" className="border-[var(--outline-variant)]">
              Dev Mode
            </Badge>
          </div>
          <CardDescription className="text-xs text-[var(--on-surface-variant)]">
            Live security events and consent transactions streamed from NestJS backend.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-xl border border-dashed border-[var(--outline-variant)]/60 bg-[var(--surface-container-low)] p-8 text-center text-xs text-[var(--on-surface-variant)]">
            Initial setup placeholder. Real admin operations will require verified
            superadmin tokens.
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

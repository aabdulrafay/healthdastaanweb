import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Calendar, Settings, Users } from "lucide-react";
import { DashboardCounts } from "@/components/ui/dashboard-counts";
import { DoctorAvailabilityPanel } from "@/components/doctor/doctor-availability-panel";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function Page() {
  const t = await getTranslations("workspace");
  return (
    <div className="space-y-6">
      <DashboardCounts title={t("doctor")} />
      <DoctorAvailabilityPanel />
      <section className="grid gap-4 sm:grid-cols-3" aria-label="Quick actions">
        <Link href="/doctor/schedule" className="block">
          <Card className="hover:border-hd-secondary transition-colors">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-base font-semibold">
                Schedule &amp; Appointments
              </CardTitle>
              <Calendar className="text-hd-secondary h-5 w-5" aria-hidden="true" />
            </CardHeader>
            <CardContent className="text-hd-small text-hd-text-secondary">
              Manage weekly availability slots and upcoming appointments.
            </CardContent>
          </Card>
        </Link>
        <Link href="/doctor/patients" className="block">
          <Card className="hover:border-hd-secondary transition-colors">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-base font-semibold">Shared Patients</CardTitle>
              <Users className="text-hd-secondary h-5 w-5" aria-hidden="true" />
            </CardHeader>
            <CardContent className="text-hd-small text-hd-text-secondary">
              View consented patient records and clinical history.
            </CardContent>
          </Card>
        </Link>
        <Link href="/doctor/settings" className="block">
          <Card className="hover:border-hd-secondary transition-colors">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-base font-semibold">
                Fees &amp; Profile
              </CardTitle>
              <Settings className="text-hd-secondary h-5 w-5" aria-hidden="true" />
            </CardHeader>
            <CardContent className="text-hd-small text-hd-text-secondary">
              Update day/night consultation fees, languages, and service mode.
            </CardContent>
          </Card>
        </Link>
      </section>
    </div>
  );
}

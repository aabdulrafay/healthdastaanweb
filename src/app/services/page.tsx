import Link from "next/link";
import { ArrowRight, Building2, Stethoscope, KeyRound } from "lucide-react";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { Button } from "@/components/ui/button";

export default function ServicesPage() {
  const services = [
    [
      Stethoscope,
      "Doctor workspace",
      "Review your professional profile, connect to authorized records, and keep clinical work organized.",
    ],
    [
      Building2,
      "Hospital and clinic workspace",
      "Onboard your facility, manage its connected services, and prepare your teams for responsible collaboration.",
    ],
    [
      KeyRound,
      "Secure connections",
      "Connect verified clinics, hospitals, and diagnostic partners through safe, authorized health information channels.",
    ],
  ];
  return (
    <div className="min-h-screen bg-[#f7f9ff] text-[#121d27] dark:bg-[#0b131e] dark:text-[#f1f5f9]">
      <PublicHeader />
      <main className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <p className="text-sm font-bold tracking-[0.2em] text-[#00A896] uppercase">
          One platform, two workspaces
        </p>
        <h1 className="mt-4 max-w-3xl text-4xl font-extrabold tracking-tight text-[#002654] sm:text-6xl dark:text-white">
          Tools that respect the work behind every care decision.
        </h1>
        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {services.map(([Icon, title, description]) => {
            const ServiceIcon = Icon as typeof Stethoscope;
            return (
              <div
                key={String(title)}
                className="rounded-3xl border border-slate-200/80 bg-white p-7 shadow-xs transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:shadow-md dark:border-slate-800 dark:bg-[#111C2A]"
              >
                <ServiceIcon className="h-8 w-8 text-[#00A896]" />
                <h2 className="mt-6 text-xl font-bold">{String(title)}</h2>
                <p className="mt-3 min-h-20 text-sm leading-6 text-[#737781] dark:text-[#94A3B8]">
                  {String(description)}
                </p>
                <Link
                  href={
                    String(title).startsWith("Hospital")
                      ? "/organization/register"
                      : "/signup"
                  }
                  className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-[#006b5f] transition-all hover:translate-x-0.5 hover:text-[#00A896] dark:text-[#0ED2B0]"
                >
                  Get started <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            );
          })}
        </div>
        <div className="shadow-clinical-2 mt-16 rounded-3xl bg-[#002654] p-8 text-white sm:p-12">
          <h2 className="text-2xl font-bold">Ready to bring your team together?</h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-[#dbe8ff]">
            Choose a professional workspace and begin with a verified account.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/signup">
              <Button variant="secondary" className="shadow-glow-aqua font-bold">
                Join as a practitioner
              </Button>
            </Link>
            <Link href="/organization/register">
              <Button
                variant="outline"
                className="border-white/30 bg-transparent font-bold text-white hover:bg-white/10"
              >
                Register a facility
              </Button>
            </Link>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}

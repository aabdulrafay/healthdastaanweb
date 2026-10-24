import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import {
  Activity,
  ShieldCheck,
  GitFork,
  BrainCircuit,
  ArrowRight,
  Stethoscope,
  Building2,
  UserCog,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BrandEmblem } from "@/components/ui/brand-emblem";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { ClinicalTelemetryPreview } from "@/components/landing/ClinicalTelemetryPreview";

export default async function HomePage() {
  const t = await getTranslations();
  const locale = await getLocale();

  return (
    <div className="flex min-h-screen flex-col bg-[#f7f9ff] text-[#121d27] dark:bg-[#0b131e] dark:text-[#f1f5f9]">
      {/* Top Luminous Clinical Navigation Header */}
      <header className="sticky top-0 z-40 border-b border-[rgba(11,60,120,0.08)] bg-white/85 backdrop-blur-md dark:border-[#1E3046] dark:bg-[#0b131e]/85">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="group flex items-center gap-3">
            <BrandEmblem
              size={40}
              className="transition-transform group-hover:scale-105"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-extrabold tracking-tight text-[#002654] dark:text-white">
                  {t("common.brand")}
                </span>
                <Badge variant="primary" className="hidden text-[10px] sm:inline-flex">
                  FHIR R4 Ready
                </Badge>
              </div>
              <span className="hidden text-xs text-[#737781] sm:block dark:text-[#94A3B8]">
                {t("common.tagline")}
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <Link href="/status">
              <Button
                variant="ghost"
                size="sm"
                className="hidden text-xs font-semibold sm:flex"
              >
                <Activity className="me-1.5 h-3.5 w-3.5 text-[#00A896]" />
                <span>{t("common.status")}</span>
              </Button>
            </Link>

            <LanguageSwitcher currentLocale={locale} />

            <Link href="/login">
              <Button
                id="landing-login-button"
                size="sm"
                className="shadow-clinical-1 gap-2"
              >
                <span>{t("common.login")}</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="relative overflow-hidden py-14 sm:py-20 lg:py-24">
          {/* Subtle luminous ambient background glows */}
          <div className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-96 w-96 -translate-x-1/2 rounded-full bg-[rgba(0,168,150,0.1)] blur-3xl" />
          <div className="pointer-events-none absolute top-1/3 -left-20 -z-10 h-72 w-72 rounded-full bg-[rgba(11,60,120,0.06)] blur-3xl" />

          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[rgba(0,168,150,0.25)] bg-[rgba(0,168,150,0.08)] px-3.5 py-1 text-xs font-semibold text-[#008375] dark:text-[#0ED2B0]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{t("landing.badge")}</span>
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight text-[#002654] sm:text-5xl lg:text-6xl dark:text-white">
                {t("landing.heroTitle")}
              </h1>

              <p className="mt-5 text-base leading-relaxed text-[#434750] sm:text-lg dark:text-[#CBD5E1]">
                {t("landing.heroSubtitle")}
              </p>

              {/* Action Buttons */}
              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <Link href="/login">
                  <Button
                    size="lg"
                    className="shadow-glow-aqua h-12 px-8 text-base font-bold"
                  >
                    <span>{t("landing.ctaLogin")}</span>
                    <ArrowRight className="ms-2 h-4 w-4" />
                  </Button>
                </Link>

                <Link href="/status">
                  <Button
                    variant="secondary"
                    size="lg"
                    className="h-12 px-8 text-base font-bold"
                  >
                    <Activity className="me-2 h-4 w-4 text-[#00A896]" />
                    <span>{t("landing.ctaStatus")}</span>
                  </Button>
                </Link>
              </div>
            </div>

            {/* Live Interactive Telemetry Showcase Component */}
            <div className="mt-14 sm:mt-16">
              <ClinicalTelemetryPreview />
            </div>

            {/* Core Feature Value Propositions */}
            <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-3">
              <Card
                telemetryAccent="cleared"
                className="bg-white/80 p-6 backdrop-blur-xs dark:bg-[#111C2A]/80"
              >
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[rgba(0,135,90,0.1)] text-[#00875A] dark:bg-[rgba(16,185,129,0.16)] dark:text-[#10B981]">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-[#002654] dark:text-white">
                  {t("landing.featureConsentTitle")}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#434750] dark:text-[#94A3B8]">
                  {t("landing.featureConsentDesc")}
                </p>
                <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-[#00875A] dark:text-[#10B981]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Verified on every request</span>
                </div>
              </Card>

              <Card
                telemetryAccent="monitoring"
                className="bg-white/80 p-6 backdrop-blur-xs dark:bg-[#111C2A]/80"
              >
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[rgba(0,168,150,0.12)] text-[#00A896] dark:bg-[rgba(14,210,176,0.15)] dark:text-[#0ED2B0]">
                  <GitFork className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-[#002654] dark:text-white">
                  {t("landing.featureInteroperableTitle")}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#434750] dark:text-[#94A3B8]">
                  {t("landing.featureInteroperableDesc")}
                </p>
                <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-[#006b5f] dark:text-[#0ED2B0]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>HL7 FHIR R4 Compliant</span>
                </div>
              </Card>

              <Card
                telemetryAccent="attention"
                className="bg-white/80 p-6 backdrop-blur-xs dark:bg-[#111C2A]/80"
              >
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[rgba(11,60,120,0.1)] text-[#0B3C78] dark:bg-[#1f3d6b] dark:text-[#8da8de]">
                  <BrainCircuit className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-[#002654] dark:text-white">
                  {t("landing.featureMentalHealthTitle")}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#434750] dark:text-[#94A3B8]">
                  {t("landing.featureMentalHealthDesc")}
                </p>
                <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-[#002654] dark:text-[#8da8de]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Cognitive equilibrium tracking</span>
                </div>
              </Card>
            </div>

            {/* Three Role-Based Portals (Single Next.js Domain Architecture) */}
            <div className="shadow-clinical-1 mt-16 rounded-2xl border border-[rgba(11,60,120,0.08)] bg-white p-6 sm:p-8 dark:border-[#1E3046] dark:bg-[#111C2A]">
              <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-xl font-bold tracking-tight text-[#002654] dark:text-white">
                    Clinical Portals (Single Next.js Domain)
                  </h2>
                  <p className="text-sm text-[#737781] dark:text-[#94A3B8]">
                    Role-isolated workspaces protected cryptographically by the NestJS
                    backend.
                  </p>
                </div>
                <Badge variant="primary" className="w-fit text-xs">
                  Zero Trust • Consent-Governed
                </Badge>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {/* Doctor Portal */}
                <Link
                  href="/doctor"
                  className="group hover:shadow-clinical-2 relative flex flex-col justify-between rounded-xl border border-[rgba(11,60,120,0.1)] bg-[#f7f9ff] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#00875A] hover:bg-white dark:border-[#1E3046] dark:bg-[#162436] dark:hover:border-[#10B981]"
                >
                  <div className="absolute top-0 bottom-0 left-0 w-1 rounded-l-xl bg-[#00875A] dark:bg-[#10B981]" />
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[rgba(0,135,90,0.12)] text-[#00875A] dark:text-[#10B981]">
                        <Stethoscope className="h-5 w-5" />
                      </div>
                      <Badge variant="cleared" className="text-[10px]">
                        Clinical
                      </Badge>
                    </div>
                    <h3 className="mt-3 text-base font-bold text-[#002654] group-hover:text-[#00875A] dark:text-white dark:group-hover:text-[#10B981]">
                      {t("common.doctorPortal")}
                    </h3>
                    <p className="mt-1 font-mono text-xs text-[#737781] dark:text-[#94A3B8]">
                      /doctor
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#434750] dark:text-[#CBD5E1]">
                      Consultations, longitudinal patient histories, and mental health
                      assessment review.
                    </p>
                  </div>
                  <div className="mt-4 flex items-center text-xs font-semibold text-[#00875A] dark:text-[#10B981]">
                    <span>Enter Workspace</span>
                    <ArrowRight className="ms-1 h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>

                {/* Organization Portal */}
                <Link
                  href="/org"
                  className="group hover:shadow-clinical-2 relative flex flex-col justify-between rounded-xl border border-[rgba(11,60,120,0.1)] bg-[#f7f9ff] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#00A896] hover:bg-white dark:border-[#1E3046] dark:bg-[#162436] dark:hover:border-[#0ED2B0]"
                >
                  <div className="absolute top-0 bottom-0 left-0 w-1 rounded-l-xl bg-[#00A896] dark:bg-[#0ED2B0]" />
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[rgba(0,168,150,0.12)] text-[#00A896] dark:text-[#0ED2B0]">
                        <Building2 className="h-5 w-5" />
                      </div>
                      <Badge variant="tracking" className="text-[10px]">
                        Hospital / Clinic
                      </Badge>
                    </div>
                    <h3 className="mt-3 text-base font-bold text-[#002654] group-hover:text-[#00A896] dark:text-white dark:group-hover:text-[#0ED2B0]">
                      {t("common.orgPortal")}
                    </h3>
                    <p className="mt-1 font-mono text-xs text-[#737781] dark:text-[#94A3B8]">
                      /org
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#434750] dark:text-[#CBD5E1]">
                      Facility staff rosters, credential audits, and hospital
                      interoperability nodes.
                    </p>
                  </div>
                  <div className="mt-4 flex items-center text-xs font-semibold text-[#006b5f] dark:text-[#0ED2B0]">
                    <span>Enter Portal</span>
                    <ArrowRight className="ms-1 h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>

                {/* Platform Admin Console */}
                <Link
                  href="/admin"
                  className="group hover:shadow-clinical-2 relative flex flex-col justify-between rounded-xl border border-[rgba(11,60,120,0.1)] bg-[#f7f9ff] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#002654] hover:bg-white dark:border-[#1E3046] dark:bg-[#162436] dark:hover:border-[#8da8de]"
                >
                  <div className="absolute top-0 bottom-0 left-0 w-1 rounded-l-xl bg-[#002654] dark:bg-[#8da8de]" />
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf4ff] text-[#002654] dark:bg-[#1f3d6b] dark:text-[#8da8de]">
                        <UserCog className="h-5 w-5" />
                      </div>
                      <Badge variant="primary" className="text-[10px]">
                        Superadmin
                      </Badge>
                    </div>
                    <h3 className="mt-3 text-base font-bold text-[#002654] group-hover:text-[#0B3C78] dark:text-white dark:group-hover:text-[#8da8de]">
                      {t("common.adminPortal")}
                    </h3>
                    <p className="mt-1 font-mono text-xs text-[#737781] dark:text-[#94A3B8]">
                      /admin
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#434750] dark:text-[#CBD5E1]">
                      Global cluster telemetry, cryptographic key audits, and system
                      configuration.
                    </p>
                  </div>
                  <div className="mt-4 flex items-center text-xs font-semibold text-[#002654] dark:text-[#8da8de]">
                    <span>Enter Console</span>
                    <ArrowRight className="ms-1 h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[rgba(11,60,120,0.08)] bg-white py-8 dark:border-[#1E3046] dark:bg-[#0b131e]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-xs text-[#737781] sm:flex-row sm:px-6 lg:px-8 dark:text-[#94A3B8]">
          <div className="flex items-center gap-2">
            <BrandEmblem size={24} />
            <span>
              &copy; {new Date().getFullYear()} HealthDastaan. Final Year Project.
              Open-Source Clinical Interoperability.
            </span>
          </div>

          <div className="flex items-center gap-5">
            <Link href="/status" className="hover:text-[#002654] dark:hover:text-white">
              {t("common.status")}
            </Link>
            <Link href="/login" className="hover:text-[#002654] dark:hover:text-white">
              {t("common.login")}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";

export default async function HomePage() {
  const t = await getTranslations();
  const locale = await getLocale();

  return (
    <div className="flex min-h-screen flex-col bg-slate-50/50">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-500/20">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-slate-900">
                {t("common.brand")}
              </span>
              <span className="hidden text-xs text-slate-500 sm:ms-2 sm:inline">
                {t("common.tagline")}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/status">
              <Button variant="ghost" size="sm" className="text-xs">
                <Activity className="me-1.5 h-3.5 w-3.5 text-emerald-600" />
                <span>{t("common.status")}</span>
              </Button>
            </Link>

            <LanguageSwitcher currentLocale={locale} />

            <Link href="/login">
              <Button id="landing-login-button" size="sm">
                <span>{t("common.login")}</span>
                <ArrowRight className="ms-1.5 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="relative overflow-hidden py-20 sm:py-28 lg:py-32">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <Badge variant="default" className="mb-4 px-3 py-1 text-xs">
                {t("landing.badge")}
              </Badge>
              <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
                {t("landing.heroTitle")}
              </h1>
              <p className="mt-6 text-lg leading-relaxed text-slate-600">
                {t("landing.heroSubtitle")}
              </p>
              <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
                <Link href="/login">
                  <Button
                    size="lg"
                    className="h-12 px-8 text-base shadow-md shadow-blue-600/20"
                  >
                    <span>{t("landing.ctaLogin")}</span>
                    <ArrowRight className="ms-2 h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/status">
                  <Button variant="outline" size="lg" className="h-12 px-8 text-base">
                    <Activity className="me-2 h-4 w-4 text-emerald-600" />
                    <span>{t("landing.ctaStatus")}</span>
                  </Button>
                </Link>
              </div>
            </div>

            {/* Feature Cards */}
            <div className="mt-20 grid grid-cols-1 gap-6 sm:grid-cols-3">
              <Card className="border-slate-200 bg-white/70 backdrop-blur-xs">
                <CardHeader>
                  <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <CardTitle className="text-lg">
                    {t("landing.featureConsentTitle")}
                  </CardTitle>
                  <CardDescription className="leading-relaxed">
                    {t("landing.featureConsentDesc")}
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="border-slate-200 bg-white/70 backdrop-blur-xs">
                <CardHeader>
                  <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <GitFork className="h-5 w-5" />
                  </div>
                  <CardTitle className="text-lg">
                    {t("landing.featureInteroperableTitle")}
                  </CardTitle>
                  <CardDescription className="leading-relaxed">
                    {t("landing.featureInteroperableDesc")}
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="border-slate-200 bg-white/70 backdrop-blur-xs">
                <CardHeader>
                  <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-purple-50 text-purple-600">
                    <BrainCircuit className="h-5 w-5" />
                  </div>
                  <CardTitle className="text-lg">
                    {t("landing.featureMentalHealthTitle")}
                  </CardTitle>
                  <CardDescription className="leading-relaxed">
                    {t("landing.featureMentalHealthDesc")}
                  </CardDescription>
                </CardHeader>
              </Card>
            </div>

            {/* Portals Showcase */}
            <div className="mt-16 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8">
              <div className="mb-6 text-center sm:text-start">
                <h2 className="text-xl font-bold tracking-tight text-slate-900">
                  Role-Based Health Portals (Single Domain)
                </h2>
                <p className="text-sm text-slate-500">
                  Three dedicated workspaces served from one Next.js application,
                  protected on every request by the NestJS backend.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Link
                  href="/doctor"
                  className="group flex flex-col justify-between rounded-xl border border-slate-200 p-4 transition-all hover:border-blue-300 hover:bg-blue-50/40"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                      <Stethoscope className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="font-semibold text-slate-900 group-hover:text-blue-700">
                        {t("common.doctorPortal")}
                      </div>
                      <div className="font-mono text-xs text-slate-400">/doctor</div>
                    </div>
                  </div>
                  <p className="mt-3 text-xs text-slate-500">
                    Clinical charts, consent verification, and mental health assessment
                    review.
                  </p>
                </Link>

                <Link
                  href="/org"
                  className="group flex flex-col justify-between rounded-xl border border-slate-200 p-4 transition-all hover:border-emerald-300 hover:bg-emerald-50/40"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                      <Building2 className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="font-semibold text-slate-900 group-hover:text-emerald-700">
                        {t("common.orgPortal")}
                      </div>
                      <div className="font-mono text-xs text-slate-400">/org</div>
                    </div>
                  </div>
                  <p className="mt-3 text-xs text-slate-500">
                    Clinic administration, practitioner credentialing, and
                    interoperability endpoints.
                  </p>
                </Link>

                <Link
                  href="/admin"
                  className="group flex flex-col justify-between rounded-xl border border-slate-200 p-4 transition-all hover:border-purple-300 hover:bg-purple-50/40"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-100 text-purple-700">
                      <UserCog className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="font-semibold text-slate-900 group-hover:text-purple-700">
                        {t("common.adminPortal")}
                      </div>
                      <div className="font-mono text-xs text-slate-400">/admin</div>
                    </div>
                  </div>
                  <p className="mt-3 text-xs text-slate-500">
                    Platform audit trails, system configurations, and superadmin
                    telemetry.
                  </p>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <div>
            &copy; {new Date().getFullYear()} HealthDastaan. Final Year Project.
            Open-source healthcare interoperability.
          </div>
          <div className="flex items-center gap-4">
            <Link href="/status" className="hover:text-slate-900">
              {t("common.status")}
            </Link>
            <Link href="/login" className="hover:text-slate-900">
              {t("common.login")}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

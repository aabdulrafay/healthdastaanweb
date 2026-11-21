import Link from "next/link";
import {
  ShieldCheck,
  Users,
  Network,
  ArrowRight,
  HeartPulse,
  Sparkles,
} from "lucide-react";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { Button } from "@/components/ui/button";

export default function AboutPage() {
  const pillars = [
    {
      icon: ShieldCheck,
      title: "Trust by design",
      description:
        "Every clinical action is tied directly to verified patient consent and protected by enterprise health standards.",
      accent: "text-[#00875A] dark:text-[#10B981]",
      bg: "bg-[rgba(0,135,90,0.1)] dark:bg-[rgba(16,185,129,0.15)]",
    },
    {
      icon: Users,
      title: "Built for clinical teams",
      description:
        "Practitioners, clinics, hospitals, and laboratories collaborate seamlessly on one secure, shared network.",
      accent: "text-[#00A896] dark:text-[#0ED2B0]",
      bg: "bg-[rgba(0,168,150,0.1)] dark:bg-[rgba(14,210,176,0.15)]",
    },
    {
      icon: Network,
      title: "Open health collaboration",
      description:
        "Built on modern healthcare standards, enabling clinics and hospitals to connect their existing clinical records smoothly.",
      accent: "text-[#002654] dark:text-[#abc7fe]",
      bg: "bg-[rgba(0,38,84,0.08)] dark:bg-[rgba(171,199,254,0.15)]",
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#f7f9ff] text-[#121d27] dark:bg-[#0b131e] dark:text-[#f1f5f9]">
      <PublicHeader />
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="pointer-events-none absolute -top-32 left-1/2 -z-10 h-96 w-96 -translate-x-1/2 rounded-full bg-[rgba(0,168,150,0.12)] blur-3xl" />
          <div className="mx-auto max-w-4xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-[rgba(0,168,150,0.25)] bg-[rgba(0,168,150,0.08)] px-3.5 py-1 text-xs font-bold text-[#008375] uppercase dark:text-[#0ED2B0]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Why HealthDastaan</span>
            </div>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-[#002654] sm:text-6xl dark:text-white">
              A clearer way for care teams to work together.
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-[#434750] dark:text-[#CBD5E1]">
              HealthDastaan provides healthcare practitioners and clinical organizations
              with a dependable, consent-driven workspace for unified patient records,
              continuous health records, and secure care collaboration.
            </p>
          </div>
        </section>

        {/* Pillars Grid */}
        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-3">
            {pillars.map(({ icon: Icon, title, description, accent, bg }) => (
              <div
                key={title}
                className="shadow-clinical-1 hover:shadow-clinical-2 rounded-3xl border border-[#dbe5f2] bg-white p-7 transition-all duration-300 hover:-translate-y-1 dark:border-[#1E3046] dark:bg-[#111C2A]"
              >
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl ${bg} ${accent}`}
                >
                  <Icon className="h-6 w-6" />
                </div>
                <h2 className="mt-6 text-xl font-bold text-[#002654] dark:text-white">
                  {title}
                </h2>
                <p className="mt-3 text-sm leading-6 text-[#737781] dark:text-[#94A3B8]">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Banner CTA */}
        <section className="mx-4 mb-20 rounded-3xl bg-[#002654] px-6 py-12 text-center text-white sm:mx-6 lg:mx-auto lg:max-w-6xl lg:px-12">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-[#00A896]">
            <HeartPulse className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-3xl font-bold">Join the connected care network</h2>
          <p className="mx-auto mt-3 max-w-xl leading-7 text-[#dbe8ff]">
            Whether you are an individual specialist or a hospital system administrator,
            HealthDastaan is built to elevate clinical collaboration.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
            <Link href="/signup">
              <Button size="lg" className="shadow-glow-aqua gap-2 font-bold">
                Join as a practitioner
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/organization/register">
              <Button
                variant="outline"
                size="lg"
                className="border-white/30 bg-transparent font-bold text-white hover:bg-white/10"
              >
                Register a facility
              </Button>
            </Link>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}

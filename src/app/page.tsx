import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { verifyServerAccessToken } from "@/lib/jwt-auth";
import { ArrowRight, HeartHandshake, ShieldCheck, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";

const highlights = [
  {
    icon: ShieldCheck,
    title: "Your information stays private",
    description:
      "Your health information is handled with care and shared only when it is needed.",
  },
  {
    icon: Users,
    title: "Better conversations with your care team",
    description:
      "Keep the details that matter together so you can spend more time on your wellbeing.",
  },
  {
    icon: HeartHandshake,
    title: "Support that feels connected",
    description:
      "HealthDastaan helps make every step of your care journey clearer and more personal.",
  },
];

export default async function HomePage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("hd_access_token")?.value;

  if (token) {
    const auth = await verifyServerAccessToken(token);
    if (auth.isValid && !auth.isExpired && auth.verifiedRoles.length > 0) {
      redirect(`/${auth.verifiedRoles[0]}`);
    }
  }

  const t = await getTranslations();

  return (
    <div className="flex min-h-screen flex-col bg-[#f7f9ff] text-[#121d27] dark:bg-[#0b131e] dark:text-[#f1f5f9]">
      <PublicHeader />

      <main className="flex-1">
        <section className="relative overflow-hidden px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="pointer-events-none absolute -top-32 left-1/2 -z-10 h-96 w-96 -translate-x-1/2 rounded-full bg-[rgba(0,168,150,0.12)] blur-3xl" />
          <div className="mx-auto max-w-4xl text-center">
            <p className="text-sm font-bold tracking-[0.2em] text-[#008375] uppercase dark:text-[#0ED2B0]">
              {t("landing.badge")}
            </p>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-[#002654] sm:text-6xl dark:text-white">
              {t("landing.heroTitle")}
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-[#434750] dark:text-[#CBD5E1]">
              {t("landing.heroSubtitle")}
            </p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
              <Link href="/about">
                <Button
                  size="lg"
                  className="h-12 gap-2 px-7 shadow-lg shadow-[#00A896]/15"
                >
                  Learn more
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/contact">
                <Button variant="secondary" size="lg" className="h-12 px-7">
                  Talk to us
                </Button>
              </Link>
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl gap-5 px-4 pb-20 sm:px-6 md:grid-cols-3 lg:px-8">
          {highlights.map(({ icon: Icon, title, description }) => (
            <article
              key={title}
              className="rounded-3xl border border-slate-200/80 bg-white p-7 shadow-xs transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:shadow-md dark:border-slate-800 dark:bg-[#111C2A]"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e2f5f1] text-[#008375] dark:bg-[#123b3b] dark:text-[#0ED2B0]">
                <Icon className="h-6 w-6" />
              </div>
              <h2 className="mt-6 text-xl font-bold text-[#002654] dark:text-white">
                {title}
              </h2>
              <p className="mt-3 text-sm leading-6 text-[#737781] dark:text-[#94A3B8]">
                {description}
              </p>
            </article>
          ))}
        </section>

        <section className="mx-4 mb-20 rounded-3xl bg-[#002654] px-6 py-12 text-center text-white sm:mx-6 lg:mx-auto lg:max-w-6xl lg:px-12">
          <h2 className="text-3xl font-bold">Care starts with a clear conversation.</h2>
          <p className="mx-auto mt-3 max-w-xl leading-7 text-[#dbe8ff]">
            Discover a calmer, more connected way to manage the information around your
            health.
          </p>
          <Link href="/contact" className="mt-7 inline-block">
            <Button variant="secondary" size="lg">
              Get in touch
            </Button>
          </Link>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}

import { Bell, Download, Smartphone, ShieldCheck } from "lucide-react";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";

const benefits = [
  {
    icon: Smartphone,
    title: "Keep it close",
    description: "Have helpful health information with you wherever you go.",
  },
  {
    icon: Bell,
    title: "Stay up to date",
    description: "Get gentle reminders and important updates in one place.",
  },
  {
    icon: ShieldCheck,
    title: "Designed with care",
    description: "Your privacy remains at the heart of every HealthDastaan experience.",
  },
];

export default function MobileAppPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f7f9ff] text-[#121d27] dark:bg-[#0b131e] dark:text-[#f1f5f9]">
      <PublicHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="pointer-events-none absolute -top-32 left-1/2 -z-10 h-96 w-96 -translate-x-1/2 rounded-full bg-[rgba(0,168,150,0.12)] blur-3xl" />
          <div className="mx-auto max-w-3xl text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-[#e2f5f1] text-[#008375] dark:bg-[#123b3b] dark:text-[#0ED2B0]">
              <Smartphone className="h-8 w-8" />
            </div>
            <p className="mt-7 text-sm font-bold tracking-[0.2em] text-[#008375] uppercase dark:text-[#0ED2B0]">
              HealthDastaan mobile app
            </p>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-[#002654] sm:text-6xl dark:text-white">
              Your care, wherever life takes you.
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-[#434750] dark:text-[#CBD5E1]">
              The HealthDastaan mobile app is coming soon. We are creating a simple,
              caring way to stay connected with the information that matters to you.
            </p>
            <div className="mt-9 flex flex-wrap justify-center gap-4">
              <div className="shadow-clinical-1 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-left transition-all hover:border-[#00A896] dark:border-slate-700 dark:bg-[#111C2A]">
                <Download className="h-6 w-6 text-[#00A896]" />
                <span>
                  <span className="block text-[10px] font-bold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
                    Coming soon on
                  </span>
                  <span className="text-sm font-bold text-[#002654] dark:text-white">
                    Google Play Store
                  </span>
                </span>
              </div>
              <div className="shadow-clinical-1 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-left transition-all hover:border-[#00A896] dark:border-slate-700 dark:bg-[#111C2A]">
                <Smartphone className="h-6 w-6 text-[#002654] dark:text-[#abc7fe]" />
                <span>
                  <span className="block text-[10px] font-bold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
                    Coming soon on
                  </span>
                  <span className="text-sm font-bold text-[#002654] dark:text-white">
                    Apple App Store
                  </span>
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl gap-5 px-4 pb-20 sm:px-6 md:grid-cols-3 lg:px-8">
          {benefits.map(({ icon: Icon, title, description }) => (
            <article
              key={title}
              className="rounded-3xl border border-slate-200/80 bg-white p-7 shadow-xs transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:shadow-md dark:border-slate-800 dark:bg-[#111C2A]"
            >
              <Icon className="h-7 w-7 text-[#00A896] dark:text-[#0ED2B0]" />
              <h2 className="mt-5 text-xl font-bold text-[#002654] dark:text-white">
                {title}
              </h2>
              <p className="mt-3 text-sm leading-6 text-[#737781] dark:text-[#94A3B8]">
                {description}
              </p>
            </article>
          ))}
        </section>

        <section className="mx-4 mb-20 rounded-3xl bg-[#002654] px-6 py-10 text-center text-white sm:mx-6 lg:mx-auto lg:max-w-6xl">
          <h2 className="text-2xl font-bold">We will let you know when it is ready.</h2>
          <p className="mx-auto mt-3 max-w-xl leading-7 text-[#dbe8ff]">
            Follow HealthDastaan for updates, or contact us if you would like to hear
            more.
          </p>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}

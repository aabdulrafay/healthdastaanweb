import { ShieldCheck, Users, Network } from "lucide-react";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#f7f9ff] text-[#121d27] dark:bg-[#0b131e] dark:text-[#f1f5f9]">
      <PublicHeader />
      <main className="mx-auto max-w-5xl px-4 py-20 sm:px-6">
        <p className="text-sm font-bold tracking-[0.2em] text-[#00A896] uppercase">
          Why HealthDastaan
        </p>
        <h1 className="mt-4 max-w-3xl text-4xl font-extrabold tracking-tight text-[#002654] sm:text-6xl dark:text-white">
          A clearer way for care teams to work together.
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-[#434750] dark:text-[#CBD5E1]">
          HealthDastaan gives doctors and healthcare organizations a dependable shared
          workspace for connected records, consent-aware collaboration, and trusted
          integrations.
        </p>
        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {[
            [
              ShieldCheck,
              "Trust by design",
              "Every protected action is checked by the backend and tied to a clear identity.",
            ],
            [
              Users,
              "Built for teams",
              "Practitioners, clinics, hospitals, and laboratories can work from the same foundation.",
            ],
            [
              Network,
              "Ready to connect",
              "Secure integration tools help existing systems exchange information responsibly.",
            ],
          ].map(([Icon, title, description]) => {
            const FeatureIcon = Icon as typeof ShieldCheck;
            return (
              <div
                key={String(title)}
                className="rounded-2xl border border-[#dbe5f2] bg-white p-6 dark:border-[#1E3046] dark:bg-[#111C2A]"
              >
                <FeatureIcon className="h-7 w-7 text-[#00A896]" />
                <h2 className="mt-5 text-lg font-bold">{String(title)}</h2>
                <p className="mt-2 text-sm leading-6 text-[#737781] dark:text-[#94A3B8]">
                  {String(description)}
                </p>
              </div>
            );
          })}
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}

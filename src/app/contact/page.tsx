import { Mail, MapPin, MessageCircle } from "lucide-react";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-[#f7f9ff] text-[#121d27] dark:bg-[#0b131e] dark:text-[#f1f5f9]">
      <PublicHeader />
      <main className="mx-auto grid max-w-6xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2">
        <div>
          <p className="text-sm font-bold tracking-[0.2em] text-[#00A896] uppercase">
            Contact
          </p>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-[#002654] sm:text-6xl dark:text-white">
            Let’s make connected care easier.
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-8 text-[#434750] dark:text-[#CBD5E1]">
            Talk to our team about practitioner access, facility onboarding, or secure
            integrations.
          </p>
        </div>
        <div className="space-y-4">
          {[
            [Mail, "Email", "support@healthdastaan.com"],
            [
              MessageCircle,
              "Professional access",
              "Sign in or request a practitioner account for workspace support.",
            ],
            [MapPin, "Pakistan", "Serving healthcare teams across Pakistan."],
          ].map(([Icon, title, description]) => {
            const ContactIcon = Icon as typeof Mail;
            return (
              <div
                key={String(title)}
                className="flex gap-4 rounded-2xl border border-[#dbe5f2] bg-white p-6 dark:border-[#1E3046] dark:bg-[#111C2A]"
              >
                <ContactIcon className="mt-1 h-6 w-6 shrink-0 text-[#00A896]" />
                <div>
                  <h2 className="font-bold">{String(title)}</h2>
                  <p className="mt-1 text-sm text-[#737781] dark:text-[#94A3B8]">
                    {String(description)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}

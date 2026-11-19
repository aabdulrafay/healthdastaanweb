import { Mail, MapPin, MessageCircle, Clock, Sparkles } from "lucide-react";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { ContactInquiryForm } from "@/components/forms/ContactInquiryForm";

export default function ContactPage() {
  const contactDetails = [
    {
      icon: Mail,
      title: "Email Support",
      value: "support@healthdastaan.com",
      description:
        "Direct assistance for practitioners and verified administrative contacts.",
    },
    {
      icon: MessageCircle,
      title: "Clinical Onboarding",
      value: "onboarding@healthdastaan.com",
      description:
        "Fast-track verification for PMDC-licensed clinicians and specialists.",
    },
    {
      icon: Clock,
      title: "Response SLA",
      value: "Within 24 Hours",
      description: "Dedicated technical response for clinical integration nodes.",
    },
    {
      icon: MapPin,
      title: "Regional Reach",
      value: "Pakistan Nationwide",
      description:
        "Serving healthcare networks, hospital groups, and clinics across Pakistan.",
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#f7f9ff] text-[#121d27] dark:bg-[#0b131e] dark:text-[#f1f5f9]">
      <PublicHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="pointer-events-none absolute -top-32 left-1/2 -z-10 h-96 w-96 -translate-x-1/2 rounded-full bg-[rgba(0,168,150,0.12)] blur-3xl" />
          <div className="mx-auto max-w-7xl">
            <div className="mb-12">
              <div className="inline-flex items-center gap-2 rounded-full border border-[rgba(0,168,150,0.25)] bg-[rgba(0,168,150,0.08)] px-3.5 py-1 text-xs font-bold text-[#008375] uppercase dark:text-[#0ED2B0]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Contact HealthDastaan</span>
              </div>
              <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-[#002654] sm:text-6xl dark:text-white">
                Let’s make connected care easier.
              </h1>
              <p className="mt-4 max-w-2xl text-lg text-[#434750] dark:text-[#CBD5E1]">
                Speak to our team regarding practitioner verification, healthcare facility
                onboarding, or secure HL7 FHIR integration endpoints.
              </p>
            </div>

            <div className="grid gap-10 lg:grid-cols-12">
              {/* Left Column: Contact Cards */}
              <div className="space-y-4 lg:col-span-5">
                {contactDetails.map(({ icon: Icon, title, value, description }) => (
                  <div
                    key={title}
                    className="shadow-clinical-1 hover:shadow-clinical-2 flex gap-4 rounded-3xl border border-[#dbe5f2] bg-white p-6 transition-all duration-300 dark:border-[#1E3046] dark:bg-[#111C2A]"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[rgba(0,168,150,0.1)] text-[#00A896] dark:bg-[rgba(14,210,176,0.15)] dark:text-[#0ED2B0]">
                      <Icon className="h-6 w-6" />
                    </div>
                    <div>
                      <h2 className="text-sm font-bold tracking-wider text-[#737781] uppercase dark:text-[#94A3B8]">
                        {title}
                      </h2>
                      <div className="mt-0.5 text-base font-extrabold text-[#002654] dark:text-white">
                        {value}
                      </div>
                      <p className="mt-1 text-xs leading-5 text-[#737781] dark:text-[#94A3B8]">
                        {description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Right Column: Interactive Form */}
              <div className="lg:col-span-7">
                <ContactInquiryForm />
              </div>
            </div>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}

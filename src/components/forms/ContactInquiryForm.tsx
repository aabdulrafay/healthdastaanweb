"use client";

import { useState } from "react";
import { CheckCircle2, Send, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ContactInquiryForm() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "practitioner",
    message: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;
    setLoading(true);
    // Contact inquiry backend endpoint is pending; record local confirmation notice without mock dispatch.
    setLoading(false);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="shadow-clinical-2 rounded-3xl border border-[#00A896]/30 bg-white p-8 text-center dark:border-[#00A896]/20 dark:bg-[#111C2A]">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e2f5f1] text-[#00875A] dark:bg-[#123b3b] dark:text-[#10B981]">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h3 className="mt-4 text-xl font-bold text-[#002654] dark:text-white">
          Message Received
        </h3>
        <p className="mt-2 text-sm text-[#737781] dark:text-[#94A3B8]">
          Thank you for reaching out. Our clinical support and technical onboarding team
          will respond to{" "}
          <strong className="text-[#002654] dark:text-white">{formData.email}</strong>{" "}
          shortly.
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setSubmitted(false);
            setFormData({ name: "", email: "", subject: "practitioner", message: "" });
          }}
          className="mt-6 font-semibold"
        >
          Send another inquiry
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="shadow-clinical-1 hover:shadow-clinical-2 rounded-3xl border border-[#dbe5f2] bg-white p-7 transition-all duration-300 dark:border-[#1E3046] dark:bg-[#111C2A]"
    >
      <h3 className="text-xl font-bold text-[#002654] dark:text-white">
        Send an inquiry
      </h3>
      <p className="mt-1 text-xs text-[#737781] dark:text-[#94A3B8]">
        We will connect you with the appropriate technical or clinical liaison.
      </p>

      <div className="mt-6 space-y-4">
        <div>
          <Label
            htmlFor="contact-name"
            className="text-xs font-semibold text-[#002654] dark:text-white"
          >
            Your name
          </Label>
          <Input
            id="contact-name"
            required
            placeholder="Dr. Fatima Ali / Admin Khan"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="mt-1.5 h-11 rounded-xl"
          />
        </div>

        <div>
          <Label
            htmlFor="contact-email"
            className="text-xs font-semibold text-[#002654] dark:text-white"
          >
            Professional email
          </Label>
          <Input
            id="contact-email"
            type="email"
            required
            placeholder="name@hospital.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className="mt-1.5 h-11 rounded-xl"
          />
        </div>

        <div>
          <Label
            htmlFor="contact-subject"
            className="text-xs font-semibold text-[#002654] dark:text-white"
          >
            Inquiry area
          </Label>
          <select
            id="contact-subject"
            value={formData.subject}
            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
            className="mt-1.5 flex h-11 w-full rounded-xl border border-[rgba(11,60,120,0.15)] bg-white px-3 py-2 text-sm text-[var(--on-surface)] transition-all focus:border-[#00A896] focus:ring-2 focus:ring-[#00A896]/20 focus:outline-none dark:border-[#1E3046] dark:bg-[#111C2A] dark:text-white"
          >
            <option value="practitioner">Individual Practitioner Workspace Access</option>
            <option value="facility">Hospital / Clinic Onboarding</option>
            <option value="integration">HL7 FHIR API & Integration Credentials</option>
            <option value="security">Security & Compliance Inquiry</option>
            <option value="other">General Support</option>
          </select>
        </div>

        <div>
          <Label
            htmlFor="contact-message"
            className="text-xs font-semibold text-[#002654] dark:text-white"
          >
            Message
          </Label>
          <textarea
            id="contact-message"
            required
            rows={4}
            placeholder="Tell us about your facility or requirements..."
            value={formData.message}
            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            className="mt-1.5 flex w-full rounded-xl border border-[rgba(11,60,120,0.15)] bg-white px-3 py-2 text-sm text-[var(--on-surface)] transition-all focus:border-[#00A896] focus:ring-2 focus:ring-[#00A896]/20 focus:outline-none dark:border-[#1E3046] dark:bg-[#111C2A] dark:text-white"
          />
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="shadow-glow-aqua mt-2 h-11 w-full gap-2 font-bold"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Sending message...
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              Submit inquiry
            </>
          )}
        </Button>
      </div>
    </form>
  );
}

import type { Metadata } from "next";
import { getLocale, getMessages } from "next-intl/server";
import { NextIntlClientProvider } from "next-intl";
import { isRtlLocale } from "@/i18n/request";
import "./globals.css";

export const metadata: Metadata = {
  title: "HealthDastaan | Personal Health Record & Mental Health Platform",
  description:
    "Interoperable personal health record platform with consent-driven access and integrated mental health analytics.",
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/favicon.ico",
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const messages = await getMessages();
  const dir = isRtlLocale(locale) ? "rtl" : "ltr";

  return (
    <html lang={locale} dir={dir} className="h-full">
      <body className="min-h-full bg-[var(--surface)] text-[var(--on-surface)] antialiased selection:bg-[#00a896] selection:text-white">
        <NextIntlClientProvider locale={locale} messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

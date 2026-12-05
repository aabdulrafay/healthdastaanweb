import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { getLocale, getMessages } from "next-intl/server";
import { NextIntlClientProvider } from "next-intl";
import { AlertProvider } from "@/components/ui/alert-system";
import { isRtlLocale } from "@/i18n/request";
import { SupportedLocale } from "@/types";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-plus-jakarta",
});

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
  const locale = (await getLocale()) as SupportedLocale;
  const messages = await getMessages();
  const dir = isRtlLocale(locale) ? "rtl" : "ltr";

  return (
    <html lang={locale} dir={dir} className={`h-full ${plusJakarta.variable}`}>
      <body className="min-h-full bg-[var(--surface)] text-[var(--on-surface)] antialiased selection:bg-[#00a896] selection:text-white">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <AlertProvider>{children}</AlertProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

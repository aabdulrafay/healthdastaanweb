import { getRequestConfig } from "next-intl/server";
import { cookies } from "next/headers";
import { SupportedLocale } from "@/types";

export const locales: SupportedLocale[] = ["en", "ur"];
export const defaultLocale: SupportedLocale = "en";

export function isRtlLocale(locale: string): boolean {
  return locale === "ur";
}

export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  const rawLocale = cookieStore.get("NEXT_LOCALE")?.value;
  const locale: SupportedLocale =
    rawLocale && locales.includes(rawLocale as SupportedLocale)
      ? (rawLocale as SupportedLocale)
      : defaultLocale;

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});

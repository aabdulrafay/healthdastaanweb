import { getRequestConfig } from "next-intl/server";
import { SupportedLocale } from "@/types";

export const locales: SupportedLocale[] = ["en"];
export const defaultLocale: SupportedLocale = "en";

export function isRtlLocale(): boolean {
  return false;
}

export default getRequestConfig(async () => {
  return {
    locale: "en",
    messages: (await import("../../messages/en.json")).default,
  };
});

import en from "../../messages/en.json";
import ur from "../../messages/ur.json";

export function errorMessage(code: unknown, locale = "en"): string {
  const messages: Record<string, string> = locale === "ur" ? ur.apiErrors : en.apiErrors;
  return typeof code === "string" && Object.hasOwn(messages, code)
    ? messages[code]
    : messages.fallback;
}

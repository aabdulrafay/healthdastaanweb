"use client";

import { useEffect, useState } from "react";
import { WifiOff } from "lucide-react";
import { useLocale } from "next-intl";

export function OfflineBanner() {
  const locale = useLocale();
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    const sync = () =>
      setIsOffline(typeof navigator !== "undefined" && navigator.onLine === false);
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);

  if (!isOffline) return null;

  const message =
    locale === "ur"
      ? "انٹرنیٹ کنکشن دستیاب نہیں ہے۔ اپنا کنکشن چیک کریں — ہم خودکار طور پر دوبارہ کوشش کریں گے۔"
      : "No internet connection. Check your connection – we will try again automatically.";

  return (
    <div
      role="status"
      aria-live="polite"
      className="bg-hd-danger text-hd-danger-foreground flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium"
    >
      <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}

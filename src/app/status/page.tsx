import { getApiBaseUrl } from "@/lib/config";
import { StatusClient } from "./StatusClient";

export default function StatusPage() {
  const apiBaseUrl = getApiBaseUrl();

  return (
    <div className="min-h-screen bg-[var(--surface)] p-4 py-8 sm:p-8 lg:p-12">
      <StatusClient apiBaseUrl={apiBaseUrl} />
    </div>
  );
}

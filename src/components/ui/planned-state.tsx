import { getLocale } from "next-intl/server";
import { EmptyState, PageHeader } from "./states";

export async function PlannedState({ title }: { title: string }) {
  const locale = await getLocale();
  return (
    <section className="space-y-4">
      <PageHeader title={title} />
      <EmptyState>
        {locale === "ur"
          ? "\u0645\u0646\u0635\u0648\u0628\u06c1 \u0628\u0646\u062f\u06cc \u0645\u06cc\u06ba"
          : "Planned - not available yet"}
      </EmptyState>
    </section>
  );
}

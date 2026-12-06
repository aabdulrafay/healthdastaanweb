"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { apiClient, getUserFacingErrorMessage } from "@/lib/api-client";
import { Card, CardContent } from "./card";
import { EmptyState, ErrorState, LoadingSkeleton, PageHeader } from "./states";

function total(value: unknown): number {
  if (Array.isArray(value)) return value.length;
  if (
    value &&
    typeof value === "object" &&
    "meta" in value &&
    value.meta &&
    typeof value.meta === "object" &&
    "total" in value.meta &&
    typeof value.meta.total === "number"
  )
    return value.meta.total;
  if (value && typeof value === "object" && "data" in value && Array.isArray(value.data))
    return value.data.length;
  throw new Error("Invalid dashboard payload");
}

function DashboardCount({ label, path }: { label: string; path: string }) {
  const t = useTranslations("workspace");
  const [state, setState] = useState<{ count?: number; error?: string }>({});
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    apiClient(path)
      .then(total)
      .then((count) => {
        if (active) setState({ count });
      })
      .catch((error) => {
        if (active) setState({ error: getUserFacingErrorMessage(error) });
      });
    return () => {
      active = false;
    };
  }, [path, attempt]);
  return (
    <Card>
      <CardContent>
        <h2 className="font-semibold">{label}</h2>
        {state.error ? (
          <ErrorState
            retry={() => {
              setState({});
              setAttempt((value) => value + 1);
            }}
          >
            {state.error}
          </ErrorState>
        ) : state.count === undefined ? (
          <LoadingSkeleton />
        ) : state.count === 0 ? (
          <EmptyState>{t("noRecords")}</EmptyState>
        ) : (
          <p>{state.count}</p>
        )}
      </CardContent>
    </Card>
  );
}

export function DashboardCounts({
  title,
  organization = false,
}: {
  title: string;
  organization?: boolean;
}) {
  const t = useTranslations("workspace");
  return (
    <section className="space-y-6">
      <PageHeader title={title} />
      <div className="grid gap-4 sm:grid-cols-2">
        <DashboardCount label={t("doctorPatients")} path="/v1/shared/patients" />
        <DashboardCount label={t("receivedConsents")} path="/v1/consents/received" />
        {organization && (
          <DashboardCount label={t("orgNodes")} path="/v1/organizations/me/api-clients" />
        )}
      </div>
    </section>
  );
}

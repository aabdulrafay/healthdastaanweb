"use client";

import { useTranslations } from "next-intl";
import { ResourcePanel } from "@/components/portal/ResourcePanel";
import { EmptyState, PageHeader } from "@/components/ui/states";
import { StatusChip } from "@/components/ui/status-chip";
import { doctorService } from "@/features/doctor/doctor-service";

export default function OrganizationSettingsPage() {
  const descriptor = useTranslations("descriptors");
  const t = useTranslations("clinical");
  const workspace = useTranslations("workspace");
  return (
    <div className="space-y-6">
      <PageHeader title={t("settings")} />
      <ResourcePanel
        title={t("identity")}
        load={doctorService.getProfile}
        render={(user) => {
          const organization = user.organizations?.[0];
          return organization ? (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <strong>
                  <bdi>{organization.name}</bdi>
                </strong>
                <StatusChip domain="clinic-hospital-status" value={organization.status} />
              </div>
              <p>
                {t("orgId")} <bdi className="font-mono break-all">{organization.id}</bdi>
              </p>
              <p>
                {t("role")}{" "}
                <bdi>
                  {descriptor.has(organization.role)
                    ? descriptor(organization.role)
                    : descriptor("unknown")}
                </bdi>
              </p>
            </div>
          ) : (
            <EmptyState>{t("noOrganization")}</EmptyState>
          );
        }}
      />
      <EmptyState>{workspace("planned")}</EmptyState>
    </div>
  );
}

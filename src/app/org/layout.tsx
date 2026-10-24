import { assertPortalRole } from "@/lib/role-guard";
import { PortalLayout, PortalNavItem } from "@/components/layout/PortalLayout";
import { getLocale } from "next-intl/server";

const orgNavItems: PortalNavItem[] = [
  { title: "Organization Overview", href: "/org", iconName: "building" },
  { title: "Clinicians & Staff", href: "/org/staff", iconName: "users2" },
  {
    title: "Interoperability Nodes",
    href: "/org/nodes",
    iconName: "gitFork",
    badge: "FHIR",
  },
  { title: "Consent Audits", href: "/org/audits", iconName: "shieldCheck" },
  { title: "Facility Reports", href: "/org/reports", iconName: "fileSpreadsheet" },
  { title: "Clinic Settings", href: "/org/settings", iconName: "settings" },
];

export default async function OrgLayout({ children }: { children: React.ReactNode }) {
  await assertPortalRole("org");
  const locale = await getLocale();

  return (
    <PortalLayout
      role="org"
      portalTitle="Healthcare Organization Portal"
      portalBadge="Hospital / Clinic Administration"
      navItems={orgNavItems}
      currentLocale={locale}
    >
      {children}
    </PortalLayout>
  );
}

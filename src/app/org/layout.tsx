import { assertPortalRole } from "@/lib/role-guard";
import { PortalLayout, PortalNavItem } from "@/components/layout/PortalLayout";

const orgNavItems: PortalNavItem[] = [
  { title: "Organization Overview", href: "/org", iconName: "building" },
  { title: "Clinicians & Staff", href: "/org/staff", iconName: "users2" },
  { title: "Facility Reports", href: "/org/reports", iconName: "fileSpreadsheet" },
  { title: "Consent Audits", href: "/org/audits", iconName: "shieldCheck" },
  {
    title: "Interoperability Nodes",
    href: "/org/nodes",
    iconName: "gitFork",
    badge: "Secure",
  },
  { title: "Clinic Settings", href: "/org/settings", iconName: "settings" },
];

export default async function OrgLayout({ children }: { children: React.ReactNode }) {
  await assertPortalRole("org");
  return (
    <PortalLayout
      role="org"
      portalTitle="Healthcare Organization Portal"
      portalBadge="Hospital / Clinic Administration"
      navItems={orgNavItems}
    >
      {children}
    </PortalLayout>
  );
}

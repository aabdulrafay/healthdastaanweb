import { assertPortalRole } from "@/lib/role-guard";
import { PortalLayout, PortalNavItem } from "@/components/layout/PortalLayout";
import { getLocale } from "next-intl/server";

const adminNavItems: PortalNavItem[] = [
  { title: "Admin Console", href: "/admin", iconName: "shieldAlert" },
  { title: "System Clusters", href: "/admin/clusters", iconName: "server" },
  { title: "Access & Consent Keys", href: "/admin/keys", iconName: "keyRound" },
  { title: "System Audit Logs", href: "/admin/audit", iconName: "fileText" },
  { title: "Diagnostic Status", href: "/status", iconName: "activity" },
  { title: "Global Configurations", href: "/admin/settings", iconName: "settings" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await assertPortalRole("admin");
  const locale = await getLocale();

  return (
    <PortalLayout
      role="admin"
      portalTitle="Platform Superadmin Console"
      portalBadge="Superadmin Operations"
      navItems={adminNavItems}
      adminTwoStepNotice="Important: Two-step authentication (2FA / hardware token) will be strictly required for all platform administrators in subsequent releases."
      currentLocale={locale}
    >
      {children}
    </PortalLayout>
  );
}

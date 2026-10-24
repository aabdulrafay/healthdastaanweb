import { assertPortalRole } from "@/lib/role-guard";
import { PortalLayout, PortalNavItem } from "@/components/layout/PortalLayout";
import { getLocale } from "next-intl/server";

const doctorNavItems: PortalNavItem[] = [
  { title: "Clinical Dashboard", href: "/doctor", iconName: "stethoscope" },
  { title: "My Patients", href: "/doctor/patients", iconName: "users", badge: "Mock" },
  { title: "Health Records", href: "/doctor/records", iconName: "fileHeart" },
  {
    title: "Mental Health Module",
    href: "/doctor/mental-health",
    iconName: "brainCircuit",
    badge: "AI",
  },
  { title: "Appointments", href: "/doctor/schedule", iconName: "calendar" },
  { title: "Preferences", href: "/doctor/settings", iconName: "settings" },
];

export default async function DoctorLayout({ children }: { children: React.ReactNode }) {
  await assertPortalRole("doctor");
  const locale = await getLocale();

  return (
    <PortalLayout
      role="doctor"
      portalTitle="Doctor & Specialist Portal"
      portalBadge="Clinical Workspace"
      navItems={doctorNavItems}
      currentLocale={locale}
    >
      {children}
    </PortalLayout>
  );
}

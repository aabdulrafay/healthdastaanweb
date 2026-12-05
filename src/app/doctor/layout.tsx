import { assertPortalRole } from "@/lib/role-guard";
import { PortalLayout, PortalNavItem } from "@/components/layout/PortalLayout";

const doctorNavItems: PortalNavItem[] = [
  { title: "Clinical Dashboard", href: "/doctor", iconName: "stethoscope" },
  { title: "My Patients", href: "/doctor/patients", iconName: "users" },
  { title: "Appointments", href: "/doctor/schedule", iconName: "calendar" },
  { title: "Health Records", href: "/doctor/records", iconName: "fileHeart" },
  {
    title: "Mental Health Module",
    href: "/doctor/mental-health",
    iconName: "brainCircuit",
    badge: "Protected",
  },
  { title: "Preferences", href: "/doctor/settings", iconName: "settings" },
];

export default async function DoctorLayout({ children }: { children: React.ReactNode }) {
  await assertPortalRole("doctor");
  return (
    <PortalLayout
      role="doctor"
      portalTitle="Doctor & Specialist Portal"
      portalBadge="Clinical Workspace"
      navItems={doctorNavItems}
    >
      {children}
    </PortalLayout>
  );
}

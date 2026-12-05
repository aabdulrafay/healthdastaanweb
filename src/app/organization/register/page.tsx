import { OrganizationRegistrationForm } from "@/features/org/OrganizationRegistrationForm";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";

export default function OrganizationRegisterPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f7f9ff] text-[#121d27] dark:bg-[#0b131e] dark:text-[#f1f5f9]">
      <PublicHeader />
      <main className="flex flex-1 justify-center p-4 py-12 sm:p-8">
        <OrganizationRegistrationForm />
      </main>
      <PublicFooter />
    </div>
  );
}

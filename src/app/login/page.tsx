import { LoginForm } from "@/features/auth/LoginForm";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";

export default async function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f7f9ff] text-[#121d27] dark:bg-[#0b131e] dark:text-[#f1f5f9]">
      <PublicHeader />

      {/* Main Form Center */}
      <main className="flex flex-1 items-center justify-center p-4 py-12 sm:p-6 lg:p-8">
        <LoginForm />
      </main>
      <PublicFooter />
    </div>
  );
}

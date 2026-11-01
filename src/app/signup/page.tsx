import { SignupForm } from "@/features/auth/SignupForm";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";

export default async function SignupPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f7f9ff] text-[#121d27] dark:bg-[#0b131e] dark:text-[#f1f5f9]">
      <PublicHeader />
      <main className="flex flex-1 items-center justify-center p-4 py-12">
        <SignupForm />
      </main>
      <PublicFooter />
    </div>
  );
}

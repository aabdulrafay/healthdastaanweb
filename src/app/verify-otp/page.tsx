import { Suspense } from "react";
import { OtpVerificationForm } from "@/features/auth/OtpVerificationForm";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";

export default function VerifyOtpPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f7f9ff] dark:bg-[#0b131e]">
      <PublicHeader />
      <main className="flex flex-1 items-center justify-center p-4 py-12">
        <Suspense
          fallback={
            <div className="p-8 text-center text-sm">
              Loading security verification...
            </div>
          }
        >
          <OtpVerificationForm />
        </Suspense>
      </main>
      <PublicFooter />
    </div>
  );
}

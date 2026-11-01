import { CalendarClock } from "lucide-react";

export default function DoctorSchedulePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#002654] dark:text-white">
          Appointments
        </h1>
        <p className="mt-1 text-sm text-[#737781] dark:text-[#94A3B8]">
          Your schedule will appear here when the backend appointment contract is enabled.
        </p>
      </div>
      <div className="rounded-2xl border border-dashed border-[#b8c8dd] bg-white p-10 text-center dark:border-[#1E3046] dark:bg-[#111C2A]">
        <CalendarClock className="mx-auto h-10 w-10 text-[#00A896]" />
        <p className="mt-4 font-bold">No appointment API is documented yet</p>
        <p className="mt-1 text-sm text-[#737781]">
          This screen is intentionally honest and will not show fabricated appointments.
        </p>
      </div>
    </div>
  );
}

import { ResourcePanel } from "@/components/portal/ResourcePanel";
import { doctorService } from "@/features/doctor";

export default function DoctorPatientsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#002654] dark:text-white">
          Authorized patients
        </h1>
        <p className="mt-1 text-sm text-[#737781] dark:text-[#94A3B8]">
          Patient lists and access decisions come from the backend consent boundary.
        </p>
      </div>
      <ResourcePanel
        title="Patient records"
        description="No patient identity is placed in browser URLs or logs."
        load={() => doctorService.getRecords({ page: 1, limit: 25 })}
        render={(data) => (
          <p className="text-sm text-[#737781]">
            {data.items?.length ?? 0} authorized record entries are available. Detailed
            patient fields will be shown only when the clinical API contract is published.
          </p>
        )}
      />
    </div>
  );
}

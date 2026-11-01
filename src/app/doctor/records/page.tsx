import { ResourcePanel } from "@/components/portal/ResourcePanel";
import { doctorService } from "@/features/doctor";

export default function DoctorRecordsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#002654] dark:text-white">
          Authorized health records
        </h1>
        <p className="mt-1 text-sm text-[#737781] dark:text-[#94A3B8]">
          Records are returned only when the backend confirms your identity and consent.
        </p>
      </div>
      <ResourcePanel
        title="Recent records"
        description="Live records from the protected clinical service."
        load={() => doctorService.getRecords({ page: 1, limit: 25 })}
        render={(data) => (
          <div className="space-y-3">
            {(data.items ?? []).length === 0 ? (
              <p className="text-sm text-[#737781]">
                No records are available for this workspace.
              </p>
            ) : (
              data.items.map((record) => (
                <div
                  key={record.id}
                  className="rounded-xl border border-[#dbe5f2] p-4 dark:border-[#1E3046]"
                >
                  <div className="flex justify-between gap-3">
                    <strong>{record.resourceType ?? "Clinical record"}</strong>
                    <span className="text-xs text-[#737781]">
                      {record.status ?? "Available"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#737781]">
                    {record.createdAt ?? "Date provided by service"}
                  </p>
                </div>
              ))
            )}
          </div>
        )}
      />
    </div>
  );
}

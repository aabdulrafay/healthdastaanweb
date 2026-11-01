import { ResourcePanel } from "@/components/portal/ResourcePanel";
import { doctorService } from "@/features/doctor";

export default function DoctorSettingsPage() {
  return (
    <ResourcePanel
      title="Professional profile"
      description="Profile information is loaded from the authenticated backend identity."
      load={() => doctorService.getProfile()}
      render={(profile) => (
        <dl className="grid gap-4 sm:grid-cols-2">
          {Object.entries(profile)
            .filter(([, value]) => typeof value === "string")
            .map(([key, value]) => (
              <div key={key}>
                <dt className="text-xs font-bold tracking-wider text-[#737781] uppercase">
                  {key}
                </dt>
                <dd className="mt-1 text-sm font-semibold">{value}</dd>
              </div>
            ))}
        </dl>
      )}
    />
  );
}

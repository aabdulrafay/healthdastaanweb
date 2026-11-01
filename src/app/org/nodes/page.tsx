import { ResourcePanel } from "@/components/portal/ResourcePanel";
import { orgService } from "@/features/org";

export default function OrganizationNodesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#002654] dark:text-white">
          Integration clients
        </h1>
        <p className="mt-1 text-sm text-[#737781] dark:text-[#94A3B8]">
          Manage the controlled credentials used by approved facility systems.
        </p>
      </div>
      <ResourcePanel
        title="Provisioned clients"
        description="Secrets are returned only when provisioned and are never written to logs."
        load={() => orgService.listApiClients()}
        render={(clients) => (
          <div className="space-y-3">
            {clients.length === 0 ? (
              <p className="text-sm text-[#737781]">
                No integration clients have been provisioned.
              </p>
            ) : (
              clients.map((client) => (
                <div
                  key={client.id}
                  className="flex items-center justify-between rounded-xl border border-[#dbe5f2] p-4 dark:border-[#1E3046]"
                >
                  <div>
                    <strong>{client.name ?? "API client"}</strong>
                    <p className="mt-1 text-xs text-[#737781]">
                      {client.clientId ?? client.id}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-[#00875A]">
                    {client.status ?? "active"}
                  </span>
                </div>
              ))
            )}
          </div>
        )}
      />
    </div>
  );
}

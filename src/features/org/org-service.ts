import { apiClient } from "@/lib/api-client";
import type { ApiClient } from "./org-contracts";

export const orgService = {
  listApiClientsPaged: async (
    page = 1,
    limit = 20,
    organizationId?: string
  ): Promise<{
    data: ApiClient[];
    meta: { page: number; limit: number; total: number; totalPages: number };
  }> => {
    const raw = await apiClient<
      | ApiClient[]
      | {
          data?: ApiClient[];
          meta?: { page: number; limit: number; total: number; totalPages: number };
        }
    >("/v1/organizations/me/api-clients", {
      params: { page, limit, ...(organizationId ? { organizationId } : {}) },
    });
    if (Array.isArray(raw)) {
      return {
        data: raw,
        meta: { page, limit, total: raw.length, totalPages: raw.length ? 1 : 0 },
      };
    }
    const items = Array.isArray(raw?.data) ? raw.data : [];
    const total = raw?.meta?.total ?? items.length;
    const resolvedLimit = raw?.meta?.limit ?? limit;
    return {
      data: items,
      meta: {
        page: raw?.meta?.page ?? page,
        limit: resolvedLimit,
        total,
        totalPages:
          raw?.meta?.totalPages ?? (total === 0 ? 0 : Math.ceil(total / resolvedLimit)),
      },
    };
  },

  listApiClients: async (organizationId?: string): Promise<ApiClient[]> => {
    const res = await orgService.listApiClientsPaged(1, 100, organizationId);
    return res.data;
  },

  createApiClient: (data: { name: string; scopes: string[]; organizationId?: string }) =>
    apiClient<ApiClient>("/v1/organizations/me/api-clients", {
      method: "POST",
      body: data,
    }),

  revokeApiClient: (id: string) =>
    apiClient<{ id: string; status: string; message?: string }>(
      `/v1/organizations/me/api-clients/${encodeURIComponent(id)}`,
      {
        method: "DELETE",
      }
    ),
};

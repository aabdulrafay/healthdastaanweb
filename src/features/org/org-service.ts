import { apiClient } from "@/lib/api-client";
import type { ApiClient } from "./org-contracts";

export const orgService = {
  listApiClients: (organizationId?: string) =>
    apiClient<ApiClient[]>("/v1/organizations/me/api-clients", {
      params: organizationId ? { organizationId } : undefined,
    }),
  createApiClient: (data: { name: string; scopes?: string[]; description?: string }) =>
    apiClient<ApiClient>("/v1/organizations/me/api-clients", {
      method: "POST",
      body: data,
    }),
  revokeApiClient: (id: string) =>
    apiClient<void>(`/v1/organizations/me/api-clients/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),
  exchangeClientCredentials: (clientId: string, clientSecret: string) =>
    apiClient<{ accessToken: string; expiresIn: number }>("/v1/auth/client-credentials", {
      method: "POST",
      body: { clientId, clientSecret },
    }),
};

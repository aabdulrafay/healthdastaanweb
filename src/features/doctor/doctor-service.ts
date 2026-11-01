import { apiClient } from "@/lib/api-client";

export interface PractitionerProfile {
  id: string;
  userId?: string;
  fullName?: string;
  category?: string;
  qualification?: string;
  bio?: string;
  verificationStatus?: string;
}

export interface ClinicalRecord {
  id: string;
  resourceType?: string;
  status?: string;
  createdAt?: string;
  patientId?: string;
  [key: string]: unknown;
}

export const doctorService = {
  getProfile: () => apiClient<PractitionerProfile>("/v1/auth/me"),
  getRecords: (params?: { page?: number; limit?: number }) =>
    apiClient<{ items: ClinicalRecord[]; meta?: Record<string, number> }>(
      "/v1/phr/records",
      {
        params,
      }
    ),
  getRecord: (id: string) =>
    apiClient<ClinicalRecord>(`/v1/phr/records/${encodeURIComponent(id)}`),
};

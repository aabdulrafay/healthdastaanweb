import { apiClient } from "@/lib/api-client";
import type { AuthUserDto } from "@/features/auth/auth-contracts";

export type PractitionerProfile = AuthUserDto;

export interface ClinicalRecord {
  id: string;
  resourceType?: string;
  status?: string;
  createdAt?: string;
  patientId?: string;
  [key: string]: unknown;
}

export interface ReceivedConsentPatient {
  id: string;
  givenName?: string | null;
  familyName?: string | null;
  gender?: string | null;
  dob?: string | null;
}

export interface ReceivedConsentItem {
  id: string;
  patientId: string;
  granteeType: string;
  granteeId: string;
  dataType: string;
  purpose: string;
  status: string;
  periodStart: string;
  periodEnd: string;
  grantedAt?: string;
  patient?: ReceivedConsentPatient | null;
}

export interface FhirBundleEntry {
  fullUrl?: string;
  resource?: {
    resourceType?: string;
    id?: string;
    status?: string;
    code?: {
      text?: string;
      coding?: Array<{ code?: string; display?: string; system?: string }>;
    };
    category?: Array<{
      text?: string;
      coding?: Array<{ code?: string; display?: string }>;
    }>;
    effectiveDateTime?: string;
    recordedDate?: string;
    period?: { start?: string; end?: string };
    valueQuantity?: { value?: number; unit?: string };
    valueString?: string;
    description?: string;
    type?: { text?: string; coding?: Array<{ code?: string; display?: string }> };
    [key: string]: unknown;
  };
}

export interface FhirBundleResponse {
  resourceType: "Bundle";
  type?: string;
  total?: number;
  entry?: FhirBundleEntry[];
}

export const doctorService = {
  getProfile: () => apiClient<AuthUserDto>("/v1/auth/me"),

  getReceivedConsents: (params?: {
    status?: string;
    dataType?: string;
    organizationId?: string;
    page?: number;
    limit?: number;
  }) =>
    apiClient<{
      items: ReceivedConsentItem[];
      meta?: { page: number; limit: number; total: number; totalPages: number };
    }>("/v1/consents/received", { params }),

  getPatientFhirBundle: (patientId: string) =>
    apiClient<FhirBundleResponse>(
      `/v1/fhir/Patient/${encodeURIComponent(patientId)}/$everything`
    ),
};

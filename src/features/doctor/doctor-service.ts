import {
  apiClient,
  unwrapEnvelope,
  unwrapPaginatedEnvelope,
  type PaginatedResult,
} from "@/lib/api-client";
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

export interface PractitionerDetails {
  id: string;
  userId?: string;
  givenName?: string | null;
  familyName?: string | null;
  registrationNumber?: string | null;
  registrationAuthority?: string | null;
  category?: string | null;
  verificationStatus?: string;
  bio?: string | null;
  qualification?: string | null;
  languages?: string[];
  serviceMode?: "online" | "in_person" | "both" | string | null;
  feeAmount?: number | null;
  feeCurrency?: string | null;
}

export interface UpdatePractitionerPayload {
  bio?: string;
  qualification?: string;
  languages?: string[];
  serviceMode?: "online" | "in_person" | "both";
  feeAmount?: number;
  feeCurrency?: string;
}

export interface SharedPatientItem {
  patientId: string;
  patientReference: string;
  givenName?: string | null;
  familyName?: string | null;
  age?: number | null;
  gender?: string | null;
  dataTypes: string[];
  accessTypes: Array<"read" | "write" | string>;
  purposes: string[];
  expiresAt: string;
}

export interface SharedPatientSummary {
  patientId: string;
  allergies: Array<{
    id: string;
    substanceCode?: string;
    substanceDisplay?: string;
    category?: string;
    type?: string;
    criticality?: string;
    severity?: string;
    reaction?: string;
    clinicalStatus?: string;
  }>;
  activeConditions: Array<{
    id: string;
    code?: string;
    codeDisplay?: string;
    clinicalStatus?: string;
    onsetDate?: string;
  }>;
  currentMedications: {
    statements: Array<{
      id: string;
      code?: string;
      codeDisplay?: string;
      dosageText?: string;
      status?: string;
    }>;
    prescriptions: Array<{
      id: string;
      code?: string;
      codeDisplay?: string;
      dosageInstruction?: string;
      status?: string;
    }>;
  };
  latestVitals: Array<{
    id: string;
    category?: string;
    code?: string;
    codeDisplay?: string;
    valueNumeric?: number | null;
    valueString?: string | null;
    unit?: string | null;
    effectiveTime?: string;
  }>;
}

export interface SharedObservationPayload {
  category: string;
  code: string;
  codeSystem?: string;
  codeDisplay?: string;
  valueNumeric?: number;
  valueString?: string;
  unit?: string;
  unitCode?: string;
  status?: string;
  effectiveTime?: string;
}

export interface SharedConditionPayload {
  code: string;
  codeSystem?: string;
  codeDisplay?: string;
  clinicalStatus?: string;
  onsetDate?: string;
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
  accessType?: string;
  purpose: string;
  status: string;
  periodStart: string;
  periodEnd: string;
  grantedAt?: string;
  patient?: ReceivedConsentPatient | null;
}

export interface SharedDocumentItem {
  id: string;
  patientId?: string;
  docType: string;
  status: string;
  fileName: string;
  contentType: string;
  sizeBytes?: number | null;
  description?: string | null;
  checksumSha256?: string | null;
  uploadedAt?: string | null;
  downloadUrl?: string;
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
  getProfile: () => apiClient<AuthUserDto>("/api/auth/me"),

  getPractitionerProfile: async (): Promise<PractitionerDetails> => {
    const raw = await apiClient("/v1/practitioners/me");
    return unwrapEnvelope<PractitionerDetails>(raw);
  },

  updatePractitionerProfile: async (
    payload: UpdatePractitionerPayload
  ): Promise<PractitionerDetails> => {
    const raw = await apiClient.patch("/v1/practitioners/me", payload);
    return unwrapEnvelope<PractitionerDetails>(raw);
  },

  getSharedPatients: async (): Promise<SharedPatientItem[]> => {
    const raw = await apiClient("/v1/shared/patients");
    const unwrapped = unwrapEnvelope<SharedPatientItem[]>(raw);
    return Array.isArray(unwrapped) ? unwrapped : [];
  },

  getSharedPatientSummary: async (patientId: string): Promise<SharedPatientSummary> => {
    const raw = await apiClient(
      `/v1/shared/patients/${encodeURIComponent(patientId)}/summary`
    );
    return unwrapEnvelope<SharedPatientSummary>(raw);
  },

  getSharedPatientDocuments: async (patientId: string): Promise<SharedDocumentItem[]> => {
    const raw = await apiClient(
      `/v1/shared/patients/${encodeURIComponent(patientId)}/documents`
    );
    const unwrapped = unwrapEnvelope<SharedDocumentItem[]>(raw);
    return Array.isArray(unwrapped) ? unwrapped : [];
  },

  getSharedDocumentProxyUrl: (
    patientId: string,
    documentId: string,
    disposition: "inline" | "attachment" = "inline"
  ) =>
    `/api/proxy/v1/shared/patients/${encodeURIComponent(patientId)}/documents/${encodeURIComponent(documentId)}/download?disposition=${disposition}`,

  createSharedObservation: async (
    patientId: string,
    payload: SharedObservationPayload
  ) => {
    const raw = await apiClient.post(
      `/v1/shared/patients/${encodeURIComponent(patientId)}/observations`,
      payload
    );
    return unwrapEnvelope<{ id: string; status: string }>(raw);
  },

  createSharedCondition: async (patientId: string, payload: SharedConditionPayload) => {
    const raw = await apiClient.post(
      `/v1/shared/patients/${encodeURIComponent(patientId)}/conditions`,
      payload
    );
    return unwrapEnvelope<{ id: string; status: string }>(raw);
  },

  getReceivedConsents: async (params?: {
    status?: string;
    dataType?: string;
    organizationId?: string;
    page?: number;
    limit?: number;
  }): Promise<PaginatedResult<ReceivedConsentItem>> => {
    const raw = await apiClient("/v1/consents/received", { params });
    return unwrapPaginatedEnvelope<ReceivedConsentItem>(raw);
  },

  getPatientFhirBundle: (patientId: string) =>
    apiClient<FhirBundleResponse>(
      `/v1/fhir/patients/${encodeURIComponent(patientId)}/$everything`
    ),
};

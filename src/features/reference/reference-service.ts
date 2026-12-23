import { apiClient, unwrapEnvelope } from "@/lib/api-client";
import type { PractitionerCategory } from "@/features/auth/auth-contracts";

export interface ReferenceItem {
  code: string;
  display: string;
  active?: boolean;
}

export interface CredentialRequirementItem {
  docType: string;
  labelEn: string;
  labelUr: string;
  helpTextEn: string;
  helpTextUr: string;
  required: boolean;
}

export interface FeeScheduleReference {
  dayStartHour: number;
  nightStartHour: number;
  timezone: string;
}

export interface PractitionerCategoryReference extends ReferenceItem {
  canPrescribeMedicines: boolean;
  canOrderLabTests: boolean;
  canRecordDiagnoses: boolean;
  canWriteClinicalNotes: boolean;
  requiresRegistrationNumber?: boolean;
  credentialRequirements?: CredentialRequirementItem[];
  qualifications: Array<{
    qualificationCode: string;
    qualification: ReferenceItem;
  }>;
  specializations: Array<{
    specializationCode: string;
    specialization: ReferenceItem;
  }>;
}

export interface PublicFeatureFlag {
  key: string;
  enabled: boolean;
  message: string | null;
}

export const FALLBACK_PRACTITIONER_CATEGORIES: Array<{
  code: PractitionerCategory;
  display: string;
  canPrescribeMedicines: boolean;
  canOrderLabTests: boolean;
  canRecordDiagnoses: boolean;
  canWriteClinicalNotes: boolean;
}> = [
  {
    code: "psychiatrist",
    display: "Psychiatrist",
    canPrescribeMedicines: true,
    canOrderLabTests: false,
    canRecordDiagnoses: false,
    canWriteClinicalNotes: false,
  },
  {
    code: "clinical_psychologist",
    display: "Clinical Psychologist",
    canPrescribeMedicines: false,
    canOrderLabTests: false,
    canRecordDiagnoses: false,
    canWriteClinicalNotes: false,
  },
  {
    code: "counselor",
    display: "Counselor",
    canPrescribeMedicines: false,
    canOrderLabTests: false,
    canRecordDiagnoses: false,
    canWriteClinicalNotes: false,
  },
];

let cachedCategories: PractitionerCategoryReference[] | null = null;
let cachedQualifications: ReferenceItem[] | null = null;
let cachedSpecializations: ReferenceItem[] | null = null;
let cachedFeatures: { at: number; data: PublicFeatureFlag[] } | null = null;

export const referenceService = {
  async getPractitionerCategories(): Promise<PractitionerCategoryReference[]> {
    if (cachedCategories) return cachedCategories;
    try {
      const payload = await apiClient<unknown>("/v1/reference/practitioner-categories", {
        background: true,
      });
      const list = unwrapEnvelope<PractitionerCategoryReference[]>(payload);
      if (Array.isArray(list) && list.length > 0) {
        cachedCategories = list.filter((c) => c.active !== false);
        return cachedCategories;
      }
    } catch {
      // Fall back to static taxonomy summary when reference table is not yet seeded
    }
    return FALLBACK_PRACTITIONER_CATEGORIES.map((c) => ({
      ...c,
      active: true,
      qualifications: [],
      specializations: [],
    }));
  },

  async getQualifications(): Promise<ReferenceItem[]> {
    if (cachedQualifications) return cachedQualifications;
    try {
      const payload = await apiClient<unknown>("/v1/reference/qualifications", {
        background: true,
      });
      const list = unwrapEnvelope<ReferenceItem[]>(payload);
      if (Array.isArray(list)) {
        cachedQualifications = list.filter((item) => item.active !== false);
        return cachedQualifications;
      }
    } catch {
      // Ignore unseeded or unavailable reference table cleanly
    }
    return [];
  },

  async getSpecializations(): Promise<ReferenceItem[]> {
    if (cachedSpecializations) return cachedSpecializations;
    try {
      const payload = await apiClient<unknown>("/v1/reference/specializations", {
        background: true,
      });
      const list = unwrapEnvelope<ReferenceItem[]>(payload);
      if (Array.isArray(list)) {
        cachedSpecializations = list.filter((item) => item.active !== false);
        return cachedSpecializations;
      }
    } catch {
      // Ignore unseeded or unavailable reference table cleanly
    }
    return [];
  },

  async getFeatures(force = false): Promise<PublicFeatureFlag[]> {
    if (!force && cachedFeatures && Date.now() - cachedFeatures.at < 60_000) {
      return cachedFeatures.data;
    }
    const payload = await apiClient<unknown>("/v1/features", {
      background: true,
      timeoutMs: 8_000,
    });
    const list = unwrapEnvelope<PublicFeatureFlag[]>(payload);
    const normalized = Array.isArray(list) ? list : [];
    cachedFeatures = { at: Date.now(), data: normalized };
    return normalized;
  },

  clearCache(): void {
    cachedCategories = null;
    cachedQualifications = null;
    cachedSpecializations = null;
    cachedFeatures = null;
  },
};

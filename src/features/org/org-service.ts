import { apiClient } from "@/lib/api-client";
import type {
  ApiClient,
  ClinicAppointment,
  ClinicSlot,
  Department,
  OrgMember,
  OrgServiceItem,
  Organization,
  PractitionerAffiliation,
} from "./org-contracts";

function normalizePaged<T>(
  raw:
    | T[]
    | {
        data?: T[];
        meta?: { page: number; limit: number; total: number; totalPages: number };
      },
  page: number,
  limit: number
) {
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
}

export const orgService = {
  listApiClientsPaged: async (page = 1, limit = 20, organizationId?: string) => {
    const raw = await apiClient<
      | ApiClient[]
      | {
          data?: ApiClient[];
          meta?: { page: number; limit: number; total: number; totalPages: number };
        }
    >("/v1/organizations/me/api-clients", {
      params: { page, limit, ...(organizationId ? { organizationId } : {}) },
    });
    return normalizePaged(raw, page, limit);
  },

  listApiClients: async (organizationId?: string): Promise<ApiClient[]> => {
    const res = await orgService.listApiClientsPaged(1, 100, organizationId);
    return res.data;
  },

  getMyOrganization: (organizationId?: string) =>
    apiClient<Organization>("/v1/organizations/me", {
      params: organizationId ? { organizationId } : undefined,
    }),

  updateMyOrganization: (data: {
    organizationId?: string;
    name?: string;
    typeCode?: string;
    contactEmail?: string;
    contactPhone?: string;
  }) =>
    apiClient<Organization>("/v1/organizations/me", {
      method: "PATCH",
      body: data,
    }),

  createApiClient: (data: { name: string; scopes: string[]; organizationId?: string }) =>
    apiClient<ApiClient>("/v1/organizations/me/api-clients", {
      method: "POST",
      body: data,
    }),

  rotateApiClient: (id: string) =>
    apiClient<ApiClient>(
      `/v1/organizations/me/api-clients/${encodeURIComponent(id)}/rotate`,
      {
        method: "POST",
      }
    ),

  revokeApiClient: (id: string) =>
    apiClient<{ id: string; status: string; message?: string }>(
      `/v1/organizations/me/api-clients/${encodeURIComponent(id)}`,
      {
        method: "DELETE",
      }
    ),

  listMembers: async (page = 1, limit = 20, search?: string, organizationId?: string) => {
    const raw = await apiClient<{
      data?: OrgMember[];
      meta?: { page: number; limit: number; total: number; totalPages: number };
    }>("/v1/organizations/me/members", {
      params: {
        page,
        limit,
        ...(search ? { search } : {}),
        ...(organizationId ? { organizationId } : {}),
      },
    });
    return normalizePaged(raw, page, limit);
  },

  addMember: (data: {
    email: string;
    staffRole: string;
    departmentId?: string;
    organizationId?: string;
  }) =>
    apiClient<OrgMember>("/v1/organizations/me/members", { method: "POST", body: data }),

  updateMember: (
    memberId: string,
    data: { staffRole?: string; status?: string; departmentId?: string | null }
  ) =>
    apiClient<OrgMember>(`/v1/organizations/me/members/${encodeURIComponent(memberId)}`, {
      method: "PATCH",
      body: data,
    }),

  listPractitioners: async (page = 1, limit = 20, organizationId?: string) => {
    const raw = await apiClient<{
      data?: PractitionerAffiliation[];
      meta?: { page: number; limit: number; total: number; totalPages: number };
    }>("/v1/organizations/me/practitioners", {
      params: { page, limit, ...(organizationId ? { organizationId } : {}) },
    });
    return normalizePaged(raw, page, limit);
  },

  affiliatePractitioner: (data: {
    email: string;
    departmentId?: string;
    specialtyCode?: string;
    organizationId?: string;
  }) =>
    apiClient<PractitionerAffiliation>("/v1/organizations/me/practitioners", {
      method: "POST",
      body: data,
    }),

  updatePractitionerAffiliation: (
    roleId: string,
    data: { departmentId?: string | null; isActive?: boolean }
  ) =>
    apiClient<PractitionerAffiliation>(
      `/v1/organizations/me/practitioners/${encodeURIComponent(roleId)}`,
      {
        method: "PATCH",
        body: data,
      }
    ),

  listDepartments: async (page = 1, limit = 20, organizationId?: string) => {
    const raw = await apiClient<{
      data?: Department[];
      meta?: { page: number; limit: number; total: number; totalPages: number };
    }>("/v1/organizations/me/departments", {
      params: { page, limit, ...(organizationId ? { organizationId } : {}) },
    });
    return normalizePaged(raw, page, limit);
  },

  createDepartment: (data: {
    name: string;
    code?: string;
    description?: string;
    organizationId?: string;
  }) =>
    apiClient<Department>("/v1/organizations/me/departments", {
      method: "POST",
      body: data,
    }),

  updateDepartment: (
    id: string,
    data: { name?: string; code?: string; description?: string; isActive?: boolean }
  ) =>
    apiClient<Department>(`/v1/organizations/me/departments/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: data,
    }),

  listServices: async (page = 1, limit = 20, organizationId?: string) => {
    const raw = await apiClient<{
      data?: OrgServiceItem[];
      meta?: { page: number; limit: number; total: number; totalPages: number };
    }>("/v1/organizations/me/services", {
      params: { page, limit, ...(organizationId ? { organizationId } : {}) },
    });
    return normalizePaged(raw, page, limit);
  },

  createService: (data: {
    name: string;
    code?: string;
    departmentId?: string;
    feeAmount?: number;
    organizationId?: string;
  }) =>
    apiClient<OrgServiceItem>("/v1/organizations/me/services", {
      method: "POST",
      body: data,
    }),

  updateService: (
    id: string,
    data: {
      name?: string;
      code?: string;
      departmentId?: string | null;
      feeAmount?: number;
      isActive?: boolean;
    }
  ) =>
    apiClient<OrgServiceItem>(`/v1/organizations/me/services/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: data,
    }),

  listClinicSlots: async (page = 1, limit = 50, organizationId?: string) => {
    const raw = await apiClient<{
      data?: ClinicSlot[];
      meta?: { page: number; limit: number; total: number; totalPages: number };
    }>("/v1/organizations/me/slots", {
      params: { page, limit, ...(organizationId ? { organizationId } : {}) },
    });
    return normalizePaged(raw, page, limit);
  },

  listClinicAppointments: async (page = 1, limit = 20, organizationId?: string) => {
    const raw = await apiClient<{
      data?: ClinicAppointment[];
      meta?: { page: number; limit: number; total: number; totalPages: number };
    }>("/v1/organizations/me/appointments", {
      params: { page, limit, ...(organizationId ? { organizationId } : {}) },
    });
    return normalizePaged(raw, page, limit);
  },

  bookClinicAppointment: (data: {
    slotId: string;
    patientEmail: string;
    reason?: string;
    organizationId?: string;
  }) =>
    apiClient<ClinicAppointment>("/v1/organizations/me/appointments", {
      method: "POST",
      body: data,
    }),

  rescheduleAppointment: (
    appointmentId: string,
    data: { newSlotId: string; reason?: string }
  ) =>
    apiClient<ClinicAppointment>(
      `/v1/appointments/${encodeURIComponent(appointmentId)}/reschedule`,
      {
        method: "POST",
        body: data,
      }
    ),

  cancelAppointment: (appointmentId: string, reason: string) =>
    apiClient(`/v1/appointments/${encodeURIComponent(appointmentId)}/cancel`, {
      method: "POST",
      body: { reason },
    }),

  arriveAppointment: (appointmentId: string) =>
    apiClient(`/v1/appointments/${encodeURIComponent(appointmentId)}/arrive`, {
      method: "POST",
    }),

  completeAppointment: (appointmentId: string, notes?: string) =>
    apiClient(`/v1/appointments/${encodeURIComponent(appointmentId)}/complete`, {
      method: "POST",
      body: notes ? { notes } : {},
    }),

  noShowAppointment: (appointmentId: string) =>
    apiClient(`/v1/appointments/${encodeURIComponent(appointmentId)}/no-show`, {
      method: "POST",
    }),

  createClinicSlots: (data: {
    practitionerRoleId: string;
    startTime: string;
    endTime: string;
    slotType?: "in_person" | "online";
  }) =>
    apiClient("/v1/organizations/me/slots", {
      method: "POST",
      body: {
        practitionerRoleId: data.practitionerRoleId,
        slots: [
          {
            startTime: data.startTime,
            endTime: data.endTime,
            slotType: data.slotType ?? "in_person",
          },
        ],
      },
    }),

  deleteClinicSlot: (slotId: string) =>
    apiClient(`/v1/organizations/me/slots/${encodeURIComponent(slotId)}`, {
      method: "DELETE",
    }),

  listDirectoryOrganizations: async (search = "", page = 1, limit = 20) => {
    const raw = await apiClient<{
      data?: Organization[];
      meta?: { page: number; limit: number; total: number; totalPages: number };
    }>("/v1/organizations/directory", {
      params: { ...(search ? { search } : {}), page, limit },
    });
    return normalizePaged(raw, page, limit);
  },

  listPractitionerRequests: async (page = 1, limit = 20, status?: string) => {
    const raw = await apiClient<{
      data?: Array<{
        id: string;
        practitionerId: string;
        practitionerName: string;
        practitionerEmail: string | null;
        category: string | null;
        specialtyCode: string;
        registrationNumber: string | null;
        affiliationStatus: string;
        isActive: boolean;
        departmentName: string | null;
        requestedAt: string | null;
      }>;
      meta?: { page: number; limit: number; total: number; totalPages: number };
    }>("/v1/organizations/me/practitioner-requests", {
      params: { page, limit, ...(status ? { status } : {}) },
    });
    return normalizePaged(raw, page, limit);
  },

  respondPractitionerRequest: (
    roleId: string,
    action: "accept" | "decline",
    departmentId?: string
  ) =>
    apiClient(
      `/v1/organizations/me/practitioner-requests/${encodeURIComponent(roleId)}/${action}`,
      {
        method: "POST",
        body: action === "accept" && departmentId ? { departmentId } : {},
      }
    ),

  listMyAffiliations: () =>
    apiClient<{
      data: Array<{
        id: string;
        organizationId: string;
        organizationName: string;
        organizationType: string;
        organizationCity: string | null;
        isIndividual: boolean;
        specialtyCode: string;
        affiliationStatus: string;
        isActive: boolean;
        departmentName: string | null;
        requestedAt: string | null;
      }>;
    }>("/v1/practitioners/me/affiliations"),

  requestAffiliation: (organizationId: string, specialtyCode?: string) =>
    apiClient("/v1/practitioners/me/affiliations", {
      method: "POST",
      body: { organizationId, ...(specialtyCode ? { specialtyCode } : {}) },
    }),

  leaveAffiliation: (roleId: string) =>
    apiClient(`/v1/practitioners/me/affiliations/${encodeURIComponent(roleId)}/leave`, {
      method: "POST",
    }),
};

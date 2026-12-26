export interface ApiClient {
  id: string;
  organizationId?: string;
  name: string;
  clientId: string;
  clientSecret?: string;
  warning?: string;
  status: "active" | "suspended" | "revoked" | string;
  createdAt?: string;
  revokedAt?: string | null;
  suspendedAt?: string | null;
  suspendedReason?: string | null;
  lastUsedAt?: string | null;
  scopes: string[];
}

export interface Organization {
  id: string;
  name: string;
  typeCode?: string;
  status: string;
  contactEmail?: string;
  contactPhone?: string;
  registrationNumber?: string;
  address?: string;
  createdAt?: string;
  _count?: { members?: number; apiClients?: number };
}

export interface OrganizationDetail extends Organization {
  members?: Array<{
    id: string;
    staffRole: string;
    status: string;
    user?: { id: string; email?: string; role?: string };
  }>;
  apiClients?: ApiClient[];
}

export interface Department {
  id: string;
  organizationId: string;
  name: string;
  code?: string | null;
  description?: string | null;
  isActive: boolean;
  _count?: { members?: number; practitionerRoles?: number; services?: number };
}

export interface OrgServiceItem {
  id: string;
  organizationId: string;
  departmentId?: string | null;
  name: string;
  code?: string | null;
  description?: string | null;
  feeAmount?: number | string | null;
  feeCurrency?: string;
  isActive: boolean;
  department?: { id: string; name: string; code?: string | null } | null;
}

export interface OrgMember {
  id: string;
  userId: string;
  organizationId: string;
  staffRole: "owner" | "admin" | "staff" | "front_desk" | "practitioner" | string;
  status: "active" | "invited" | "suspended" | string;
  departmentId?: string | null;
  user?: {
    id: string;
    email?: string;
    phone?: string | null;
    status?: string;
    practitioner?: { givenName?: string; familyName?: string } | null;
    patient?: { givenName?: string; familyName?: string } | null;
  };
  department?: { id: string; name: string; code?: string | null } | null;
}

export interface PractitionerAffiliation {
  id: string;
  practitionerId: string;
  organizationId: string;
  specialtyCode: string;
  departmentId?: string | null;
  isActive: boolean;
  practitioner?: {
    id: string;
    givenName?: string;
    familyName?: string;
    category?: string;
    user?: { id: string; email?: string };
  };
  department?: { id: string; name: string; code?: string | null } | null;
}

export interface ClinicSlot {
  id: string;
  startTime: string;
  endTime: string;
  slotType: string;
  isBooked: boolean;
  organization?: { id: string; name: string; city?: string | null };
  practitionerRole?: {
    id: string;
    specialtyCode?: string;
    practitioner?: {
      id: string;
      givenName?: string;
      familyName?: string;
      category?: string;
    };
  };
}

export interface ClinicAppointment {
  id: string;
  organizationId: string;
  organizationName?: string;
  patientId: string;
  patientName: string;
  patientPhone?: string | null;
  practitionerName: string;
  slotId?: string | null;
  status: string;
  appointmentType: string;
  reason?: string | null;
  startTime: string;
  endTime: string;
  feeAmount?: number | null;
  feeCurrency?: string;
  paymentStatus?: string | null;
}

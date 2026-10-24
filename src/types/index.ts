/**
 * HealthDastaan Type Definitions
 */

export type UserRole = "doctor" | "org" | "admin";

export interface UserSession {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  organizationId?: string;
}

/**
 * Standard error shape returned by HealthDastaan NestJS Backend
 */
export interface BackendErrorPayload {
  statusCode: number;
  errorCode: string;
  message: string | string[];
  requestId?: string;
  timestamp?: string;
  path?: string;
}

/**
 * Health check response from backend GET /v1/health
 */
export interface ServiceHealthIndicator {
  status: "up" | "down" | "degraded";
  message?: string;
  latencyMs?: number;
}

export interface BackendHealthResponse {
  status: "ok" | "error" | "degraded";
  timestamp: string;
  services: {
    backend: ServiceHealthIndicator;
    database: ServiceHealthIndicator;
    ai: ServiceHealthIndicator;
  };
  details?: Record<string, unknown>;
}

export type SupportedLocale = "en" | "ur";

export interface NavItem {
  titleKey: string;
  href: string;
  icon?: string;
  badge?: string;
}

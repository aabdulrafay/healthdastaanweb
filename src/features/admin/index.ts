/**
 * Admin feature module stub
 * Real platform admin queries will connect to NestJS /v1/admin endpoints
 */
export interface SystemAuditSummary {
  auditId: string;
  eventType: string;
  actor: string;
  timestamp: string;
}

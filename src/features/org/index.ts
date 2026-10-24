/**
 * Organization feature module stub
 * Real clinic queries will connect to NestJS /v1/org endpoints
 */
export interface ClinicDepartmentSummary {
  departmentId: string;
  name: string;
  staffCount: number;
  fhirNodeActive: boolean;
}

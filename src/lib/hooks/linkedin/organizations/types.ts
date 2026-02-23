/**
 * LinkedIn Organization types based on backend API response
 * GET /linkedin/organizations/ returns organizations array with these fields
 */
export interface LinkedInOrganization {
  page_id: string; // Organization URN (e.g., "urn:li:organization:123456")
  numeric_id?: string;
  page_name: string;
  page_vanity_name?: string;
  page_type?: string;
  followers_count?: number;
  localized_name?: string;
  primary_organization_type?: string;
  website?: string;
  name_data?: Record<string, unknown>;
  locations_data?: unknown[];
  logo_data?: Record<string, unknown>;
  raw_api_data?: Record<string, unknown>;
}

export interface LinkedInOrganizationsResponse {
  success: boolean;
  message: string;
  organizations?: LinkedInOrganization[];
  total?: number;
  source?: "database" | "api";
  error?: string;
}

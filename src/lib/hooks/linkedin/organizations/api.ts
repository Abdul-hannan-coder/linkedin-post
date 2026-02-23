import { apiFetch } from "../../../apiClient";
import { getCachedValue, setCachedValue, clearCachedValue } from "../../../cache";
import { API_ENDPOINTS } from "../../../config";
import type { LinkedInOrganizationsResponse } from "./types";

const CACHE_KEY = "linkedin_organizations:v1";
const CACHE_TTL_MS = 1000 * 60 * 60; // 1 hour cache

export async function fetchLinkedInOrganizations(options?: {
  forceRefresh?: boolean;
}): Promise<LinkedInOrganizationsResponse> {
  if (!options?.forceRefresh) {
    const cached = getCachedValue<LinkedInOrganizationsResponse>(CACHE_KEY);
    if (cached) return cached;
  }

  const params = new URLSearchParams();
  if (options?.forceRefresh) {
    params.append("force_refresh", "true");
  }

  const url = `${API_ENDPOINTS.LINKEDIN.ORGANIZATIONS}${params.toString() ? `?${params.toString()}` : ""}`;
  const data = await apiFetch<LinkedInOrganizationsResponse>(url, { method: "GET" }, { withAuth: true });

  if (data?.success && data?.organizations) {
    setCachedValue(CACHE_KEY, data, CACHE_TTL_MS);
  } else {
    clearCachedValue(CACHE_KEY);
  }

  return data;
}

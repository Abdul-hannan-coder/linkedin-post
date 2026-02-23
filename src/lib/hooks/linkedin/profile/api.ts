import { apiFetch } from "../../../apiClient";
import { getCachedValue, setCachedValue, clearCachedValue } from "../../../cache";
import { API_ENDPOINTS } from "../../../config";
import type { LinkedInUserProfileResponse } from "./types";

const CACHE_KEY = "linkedin_user_profile:v1";
const CACHE_TTL_MS = 1000 * 60 * 5; // 5 minutes

export async function fetchLinkedInUserProfile(options?: {
  forceRefresh?: boolean;
}): Promise<LinkedInUserProfileResponse> {
  if (!options?.forceRefresh) {
    const cached = getCachedValue<LinkedInUserProfileResponse>(CACHE_KEY);
    if (cached) return cached;
  }

  const params = new URLSearchParams();
  if (options?.forceRefresh) {
    params.append("force_refresh", "true");
  }
  const url = `${API_ENDPOINTS.LINKEDIN.USER_PROFILE}${params.toString() ? `?${params.toString()}` : ""}`;
  const data = await apiFetch<LinkedInUserProfileResponse>(url, { method: "GET" }, { withAuth: true });

  if (data?.success && data?.profile) {
    setCachedValue(CACHE_KEY, data, CACHE_TTL_MS);
  } else {
    clearCachedValue(CACHE_KEY);
  }

  return data;
}

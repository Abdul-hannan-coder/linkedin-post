import { apiFetch } from "../../../apiClient";
import { getCachedValue, setCachedValue, clearCachedValue } from "../../../cache";
import { API_ENDPOINTS } from "../../../config";
import type { LinkedInTokenResponse } from "./types";

const CACHE_KEY = "linkedin_token:v1";
const CACHE_TTL_MS = 1000 * 60 * 60 * 24 * 365; // 1 year - local-first

export async function fetchLinkedInToken(options?: {
  forceRefresh?: boolean;
}): Promise<LinkedInTokenResponse> {
  if (!options?.forceRefresh) {
    const cached = getCachedValue<LinkedInTokenResponse>(CACHE_KEY);
    if (cached) return cached;
  }

  const data = await apiFetch<LinkedInTokenResponse>(
    API_ENDPOINTS.LINKEDIN.AUTH.GET_TOKEN,
    { method: "GET" },
    { withAuth: true }
  );

  if (data?.success && data?.data) {
    setCachedValue(CACHE_KEY, data, CACHE_TTL_MS);
  } else {
    clearCachedValue(CACHE_KEY);
  }

  return data;
}

export async function deleteLinkedInToken(): Promise<{ success: boolean; message?: string }> {
  const data = await apiFetch<{ success: boolean; message?: string }>(
    API_ENDPOINTS.LINKEDIN.AUTH.DELETE_TOKEN,
    { method: "DELETE" },
    { withAuth: true }
  );
  clearCachedValue(CACHE_KEY);
  return data;
}

import { apiFetch } from "../../../apiClient";
import { getCachedValue, setCachedValue, clearCachedValue } from "../../../cache";
import { API_ENDPOINTS } from "../../../config";
import type { ScheduledPostsResponse } from "./types";

const PLATFORM = "linkedin";
const CACHE_KEY = "linkedin_scheduled_posts:v1";
const CACHE_TTL_MS = 1000 * 60 * 2; // 2 minutes

export async function fetchLinkedInScheduledPosts(options?: {
  limit?: number;
  offset?: number;
  forceRefresh?: boolean;
}): Promise<ScheduledPostsResponse> {
  const limit = options?.limit ?? 50;
  const offset = options?.offset ?? 0;
  const forceRefresh = options?.forceRefresh === true;
  const cacheKey = `${CACHE_KEY}:${limit}:${offset}`;

  if (!forceRefresh) {
    const cached = getCachedValue<ScheduledPostsResponse>(cacheKey);
    if (cached) return cached;
  }

  const params = new URLSearchParams();
  params.append("platform", PLATFORM);
  params.append("limit", String(limit));
  params.append("offset", String(offset));
  const url = `${API_ENDPOINTS.SCHEDULING.POSTS}?${params.toString()}`;
  const data = await apiFetch<ScheduledPostsResponse>(url, { method: "GET" }, { withAuth: true });

  if (data?.scheduled_posts) {
    setCachedValue(cacheKey, data, CACHE_TTL_MS);
  } else {
    clearCachedValue(cacheKey);
  }

  return data;
}

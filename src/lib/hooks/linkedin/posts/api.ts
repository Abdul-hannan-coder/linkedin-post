import { apiFetch } from "../../../apiClient";
import { getCachedValue, setCachedValue, clearCachedValue } from "../../../cache";
import { API_ENDPOINTS } from "../../../config";
import type {
  LinkedInPersonalPostsResponse,
  LinkedInOrganizationPostsResponse,
  LinkedInPersonalPost,
} from "./types";
import type { LinkedInComment } from "../comments/types";

const PERSONAL_CACHE_KEY = "linkedin_personal_posts:v1";
const ORG_CACHE_PREFIX = "linkedin_org_posts:";
const PERSONAL_POST_CACHE_PREFIX = "linkedin_personal_post:";
const PERSONAL_POST_STATS_PREFIX = "linkedin_personal_post_stats:";
const ORG_POST_STATS_PREFIX = "linkedin_org_post_stats:";
const CACHE_TTL_MS = 1000 * 60 * 5; // 5 minutes

/** Backend allows limit 1–30; values above 30 cause 422 */
const PERSONAL_POSTS_MAX_LIMIT = 30;

export async function fetchPersonalPosts(options?: {
  limit?: number;
  forceRefresh?: boolean;
}): Promise<LinkedInPersonalPostsResponse> {
  const rawLimit = options?.limit ?? 30;
  const limit = Math.min(Math.max(1, rawLimit), PERSONAL_POSTS_MAX_LIMIT);
  const forceRefresh = options?.forceRefresh === true;
  const cacheKey = `${PERSONAL_CACHE_KEY}:${limit}`;

  if (!forceRefresh) {
    const cached = getCachedValue<LinkedInPersonalPostsResponse>(cacheKey);
    if (cached) return cached;
  }

  const params = new URLSearchParams();
  params.append("limit", String(limit));
  if (forceRefresh) params.append("force_refresh", "true");
  const url = `${API_ENDPOINTS.LINKEDIN.POSTS.PERSONAL_PROFILE}?${params.toString()}`;
  const data = await apiFetch<LinkedInPersonalPostsResponse>(url, { method: "GET" }, { withAuth: true });

  if (data?.success && data?.posts) {
    setCachedValue(cacheKey, data, CACHE_TTL_MS);
  } else {
    clearCachedValue(cacheKey);
  }

  return data;
}

/** Stats object returned by personal/org post stats API */
export interface PostStatsData {
  like_count?: number | null;
  comment_count?: number | null;
  impression_count?: number | null;
  unique_impressions_count?: number | null;
  engagement?: number | null;
  share_count?: number | null;
  click_count?: number | null;
}

export interface PersonalPostStatsResponse {
  success: boolean;
  message: string;
  post_id?: string;
  post_urn?: string;
  stats?: PostStatsData;
  source?: "database" | "api";
  last_updated?: string | null;
  error?: string;
}

export interface OrganizationPostStatsResponse {
  success: boolean;
  message: string;
  post_id?: string;
  organizational_stats?: PostStatsData & Record<string, unknown>;
  last_updated?: string | null;
  error?: string;
}

/** Response from GET /linkedin/posts/personal-profile/{post_id} (full post with stats and comments) */
export interface PersonalPostFullResponse {
  success: boolean;
  message: string;
  post_id?: string;
  post_urn?: string;
  post?: LinkedInPersonalPost;
  stats?: PostStatsData | null;
  stats_source?: string;
  stats_error?: string;
  comments?: LinkedInComment[];
  comments_total?: number;
  comments_source?: string;
  comments_error?: string;
  error?: string;
}

export async function fetchPersonalPost(
  postId: string,
  options?: {
    includeStats?: boolean;
    includeComments?: boolean;
    commentsLimit?: number;
    forceRefresh?: boolean;
  }
): Promise<PersonalPostFullResponse> {
  const includeStats = options?.includeStats !== false;
  const includeComments = options?.includeComments !== false;
  const commentsLimit = options?.commentsLimit ?? 50;
  const forceRefresh = options?.forceRefresh === true;
  const cacheKey = `${PERSONAL_POST_CACHE_PREFIX}${postId}:${includeStats}:${includeComments}:${commentsLimit}`;

  if (!forceRefresh) {
    const cached = getCachedValue<PersonalPostFullResponse>(cacheKey);
    if (cached) return cached;
  }

  const params = new URLSearchParams();
  params.set("include_stats", String(includeStats));
  params.set("include_comments", String(includeComments));
  params.set("comments_limit", String(commentsLimit));
  if (forceRefresh) params.set("force_refresh", "true");
  const url = `${API_ENDPOINTS.LINKEDIN.POSTS.PERSONAL_PROFILE}/${encodeURIComponent(postId)}?${params.toString()}`;
  const data = await apiFetch<PersonalPostFullResponse>(url, { method: "GET" }, { withAuth: true });

  if (data?.success) setCachedValue(cacheKey, data, CACHE_TTL_MS);
  return data;
}

export async function fetchPersonalPostStats(
  postId: string,
  options?: { forceRefresh?: boolean }
): Promise<PersonalPostStatsResponse> {
  const forceRefresh = options?.forceRefresh === true;
  const cacheKey = `${PERSONAL_POST_STATS_PREFIX}${postId}`;

  if (!forceRefresh) {
    const cached = getCachedValue<PersonalPostStatsResponse>(cacheKey);
    if (cached) return cached;
  }

  const params = new URLSearchParams();
  if (forceRefresh) params.append("force_refresh", "true");
  const query = params.toString();
  const url = `${API_ENDPOINTS.LINKEDIN.POSTS.PERSONAL_PROFILE}/${encodeURIComponent(postId)}/stats${query ? `?${query}` : ""}`;
  const data = await apiFetch<PersonalPostStatsResponse>(url, { method: "GET" }, { withAuth: true });

  if (data?.success) setCachedValue(cacheKey, data, CACHE_TTL_MS);
  return data;
}

export async function fetchOrganizationPostStats(
  postId: string,
  organizationId: string,
  options?: { forceRefresh?: boolean }
): Promise<OrganizationPostStatsResponse> {
  const forceRefresh = options?.forceRefresh === true;
  const cacheKey = `${ORG_POST_STATS_PREFIX}${organizationId}:${postId}`;

  if (!forceRefresh) {
    const cached = getCachedValue<OrganizationPostStatsResponse>(cacheKey);
    if (cached) return cached;
  }

  const params = new URLSearchParams();
  params.append("organization_id", organizationId);
  if (forceRefresh) params.append("force_refresh", "true");
  const url = `${API_ENDPOINTS.LINKEDIN.POSTS.ORGANIZATION_STATS}/${encodeURIComponent(postId)}/stats?${params.toString()}`;
  const data = await apiFetch<OrganizationPostStatsResponse>(url, { method: "GET" }, { withAuth: true });

  if (data?.success) setCachedValue(cacheKey, data, CACHE_TTL_MS);
  return data;
}

export async function fetchOrganizationPosts(
  organizationId: string,
  options?: { limit?: number; forceRefresh?: boolean }
): Promise<LinkedInOrganizationPostsResponse> {
  const limit = options?.limit ?? 20;
  const forceRefresh = options?.forceRefresh === true;
  const cacheKey = `${ORG_CACHE_PREFIX}${organizationId}:${limit}`;

  if (!forceRefresh) {
    const cached = getCachedValue<LinkedInOrganizationPostsResponse>(cacheKey);
    if (cached) return cached;
  }

  const params = new URLSearchParams();
  params.append("limit", String(limit));
  if (forceRefresh) params.append("fresh", "true");
  const path = `${API_ENDPOINTS.LINKEDIN.POSTS.ORGANIZATION}/${encodeURIComponent(organizationId)}`;
  const url = `${path}?${params.toString()}`;
  const data = await apiFetch<LinkedInOrganizationPostsResponse>(url, { method: "GET" }, { withAuth: true });

  if (data?.success && data?.posts) {
    setCachedValue(cacheKey, data, CACHE_TTL_MS);
  } else {
    clearCachedValue(cacheKey);
  }

  return data;
}

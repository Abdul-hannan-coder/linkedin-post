import { apiFetch } from "@/lib/apiClient";
import { getCachedValue, setCachedValue, clearCachedByPrefix } from "@/lib/cache";
import { API_ENDPOINTS } from "@/lib/config";
import type {
  GetCommentsResponse,
  GenerateRepliesRequest,
  GenerateRepliesResponse,
} from "./types";

const COMMENTS_BASE = API_ENDPOINTS.LINKEDIN.COMMENTS.GET;
const COMMENT_REPLY_GENERATE = API_ENDPOINTS.LINKEDIN.COMMENT_REPLY.GENERATE;

const COMMENTS_CACHE_PREFIX = "linkedin_comments:";
const COMMENTS_TTL_MS = 1000 * 60 * 3; // 3 minutes

/**
 * Fetch comments for a LinkedIn personal post.
 * GET /linkedin/personal-profile-posting/post/{post_id}/comments
 */
export async function fetchPostComments(
  postId: string,
  options?: {
    limit?: number;
    forceRefresh?: boolean;
    withAuth?: boolean;
  }
): Promise<GetCommentsResponse> {
  const withAuth = options?.withAuth ?? true;
  const limit = options?.limit ?? 50;
  const forceRefresh = options?.forceRefresh === true;
  const cacheKey = `${COMMENTS_CACHE_PREFIX}${postId}:${limit}`;

  if (!forceRefresh) {
    const cached = getCachedValue<GetCommentsResponse>(cacheKey);
    if (cached) return cached;
  }

  const params = new URLSearchParams();
  if (options?.limit != null) params.set("limit", String(options.limit));
  if (forceRefresh) params.set("force_refresh", "true");
  const query = params.toString();
  const url = `${COMMENTS_BASE}/${encodeURIComponent(postId)}/comments${query ? `?${query}` : ""}`;
  const data = await apiFetch<GetCommentsResponse>(url, { method: "GET" }, { withAuth });

  if (data?.success) {
    setCachedValue(cacheKey, data, COMMENTS_TTL_MS);
  }

  return data;
}

/**
 * Post a reply to a comment. Invalidates comments cache for this post.
 * POST /linkedin/personal-profile-posting/post/{post_id}/comment/{comment_id}
 */
export async function replyToComment(
  postId: string,
  commentId: string,
  text: string,
  options?: { withAuth?: boolean }
): Promise<{ success: boolean; message: string; comment_id?: string }> {
  const withAuth = options?.withAuth ?? true;
  const url = `${COMMENTS_BASE}/${encodeURIComponent(postId)}/comment/${encodeURIComponent(commentId)}`;
  const result = await apiFetch(url, {
    method: "POST",
    body: JSON.stringify({ text }),
    headers: { "Content-Type": "application/json" },
  }, { withAuth });

  // Invalidate this post's comments cache so next fetch is fresh
  if ((result as { success?: boolean })?.success) {
    clearCachedByPrefix(`${COMMENTS_CACHE_PREFIX}${postId}:`);
  }

  return result as { success: boolean; message: string; comment_id?: string };
}

/**
 * Generate AI replies for comments.
 * POST /linkedin/comment-reply/generate
 */
export async function generateAiReplies(
  body: GenerateRepliesRequest,
  options?: { withAuth?: boolean }
): Promise<GenerateRepliesResponse> {
  const withAuth = options?.withAuth ?? true;
  return apiFetch<GenerateRepliesResponse>(
    COMMENT_REPLY_GENERATE,
    {
      method: "POST",
      body: JSON.stringify(body),
      headers: { "Content-Type": "application/json" },
    },
    { withAuth }
  );
}

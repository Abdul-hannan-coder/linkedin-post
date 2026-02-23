import { apiFetch } from "@/lib/apiClient";
import { getCachedValue, setCachedValue, clearCachedByPrefix } from "@/lib/cache";
import type {
  ListWatchResponse,
  ListWatchWithPostsResponse,
  EnableDisableResponse,
  ListRunsResponse,
} from "./types";

const COMMENT_WATCH_PATH = "/linkedin/comment-watch";
const WATCH_LIST_CACHE_KEY = "linkedin_comment_watch_list:v1";
const WATCH_WITH_POSTS_CACHE_KEY = "linkedin_comment_watch_with_posts:v1";
const WATCH_RUNS_CACHE_PREFIX = "linkedin_comment_watch_runs:";
const WATCH_CACHE_PREFIX = "linkedin_comment_watch";

const LIST_TTL_MS = 1000 * 60 * 5;  // 5 minutes
const RUNS_TTL_MS = 1000 * 60 * 2;  // 2 minutes

/**
 * Enable AI comment watch for a LinkedIn post.
 * POST /linkedin/comment-watch/enable
 */
export async function enableCommentWatch(
  postId: string,
  options?: { withAuth?: boolean }
): Promise<EnableDisableResponse> {
  const withAuth = options?.withAuth ?? true;
  const result = await apiFetch<EnableDisableResponse>(
    `${COMMENT_WATCH_PATH}/enable`,
    {
      method: "POST",
      body: JSON.stringify({ post_id: postId }),
      headers: { "Content-Type": "application/json" },
    },
    { withAuth }
  );
  if (result?.success) clearCachedByPrefix(WATCH_CACHE_PREFIX);
  return result;
}

/**
 * Disable AI comment watch for a LinkedIn post.
 * POST /linkedin/comment-watch/disable
 */
export async function disableCommentWatch(
  postId: string,
  options?: { withAuth?: boolean }
): Promise<EnableDisableResponse> {
  const withAuth = options?.withAuth ?? true;
  const result = await apiFetch<EnableDisableResponse>(
    `${COMMENT_WATCH_PATH}/disable`,
    {
      method: "POST",
      body: JSON.stringify({ post_id: postId }),
      headers: { "Content-Type": "application/json" },
    },
    { withAuth }
  );
  if (result?.success) clearCachedByPrefix(WATCH_CACHE_PREFIX);
  return result;
}

/**
 * List all posts where the user has AI comment watch enabled.
 * GET /linkedin/comment-watch/list
 */
export async function listCommentWatch(
  options?: { forceRefresh?: boolean; withAuth?: boolean }
): Promise<ListWatchResponse> {
  const withAuth = options?.withAuth ?? true;
  const forceRefresh = options?.forceRefresh === true;

  if (!forceRefresh) {
    const cached = getCachedValue<ListWatchResponse>(WATCH_LIST_CACHE_KEY);
    if (cached) return cached;
  }

  const data = await apiFetch<ListWatchResponse>(
    `${COMMENT_WATCH_PATH}/list`,
    { method: "GET" },
    { withAuth }
  );

  if (data?.success) setCachedValue(WATCH_LIST_CACHE_KEY, data, LIST_TTL_MS);
  return data;
}

/**
 * List watched posts with full post data from database.
 * GET /linkedin/comment-watch/list-with-posts
 */
export async function listCommentWatchWithPosts(
  options?: { forceRefresh?: boolean; withAuth?: boolean }
): Promise<ListWatchWithPostsResponse> {
  const withAuth = options?.withAuth ?? true;
  const forceRefresh = options?.forceRefresh === true;

  if (!forceRefresh) {
    const cached = getCachedValue<ListWatchWithPostsResponse>(WATCH_WITH_POSTS_CACHE_KEY);
    if (cached) return cached;
  }

  const data = await apiFetch<ListWatchWithPostsResponse>(
    `${COMMENT_WATCH_PATH}/list-with-posts`,
    { method: "GET" },
    { withAuth }
  );

  if (data?.success) setCachedValue(WATCH_WITH_POSTS_CACHE_KEY, data, LIST_TTL_MS);
  return data;
}

/**
 * Run the AI comment watcher once on demand.
 * POST /linkedin/comment-watch/run
 */
export async function runCommentWatch(
  options?: { withAuth?: boolean }
): Promise<{
  success: boolean;
  run_id?: number;
  message?: string;
  total_posts?: number;
  posts_ok?: number;
  posts_failed?: number;
  total_replies_posted?: number;
  total_replies_failed?: number;
}> {
  const withAuth = options?.withAuth ?? true;
  const result = await apiFetch(
    `${COMMENT_WATCH_PATH}/run`,
    { method: "POST" },
    { withAuth }
  );
  // Invalidate runs cache after a manual run
  clearCachedByPrefix(WATCH_RUNS_CACHE_PREFIX);
  return result as {
    success: boolean;
    run_id?: number;
    message?: string;
    total_posts?: number;
    posts_ok?: number;
    posts_failed?: number;
    total_replies_posted?: number;
    total_replies_failed?: number;
  };
}

/**
 * List recent watcher runs.
 * GET /linkedin/comment-watch/runs?limit=50
 */
export async function listCommentWatchRuns(
  options?: { limit?: number; forceRefresh?: boolean; withAuth?: boolean }
): Promise<ListRunsResponse> {
  const withAuth = options?.withAuth ?? true;
  const limit = options?.limit ?? 50;
  const forceRefresh = options?.forceRefresh === true;
  const cacheKey = `${WATCH_RUNS_CACHE_PREFIX}${limit}`;

  if (!forceRefresh) {
    const cached = getCachedValue<ListRunsResponse>(cacheKey);
    if (cached) return cached;
  }

  const params = new URLSearchParams();
  if (options?.limit != null) params.set("limit", String(options.limit));
  const query = params.toString();
  const url = query ? `${COMMENT_WATCH_PATH}/runs?${query}` : `${COMMENT_WATCH_PATH}/runs`;
  const data = await apiFetch<ListRunsResponse>(url, { method: "GET" }, { withAuth });

  if (data?.success) setCachedValue(cacheKey, data, RUNS_TTL_MS);
  return data;
}

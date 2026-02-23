/** Single post with AI comment watch enabled (from GET /linkedin/comment-watch/list) */
export interface WatchPostItem {
  post_id: string;
  enabled: boolean;
  created_at?: string | null;
  updated_at?: string | null;
}

/** Response from GET /linkedin/comment-watch/list */
export interface ListWatchResponse {
  success: boolean;
  posts: WatchPostItem[];
  total: number;
}

/** Full post data (matches LinkedInPersonalPost shape) */
export interface WatchPostData {
  post_id: string;
  post_numeric_id?: string | null;
  author?: string | null;
  activity_urn?: string | null;
  commentary?: string | null;
  post_type?: string;
  content?: Record<string, unknown> | null;
  visibility?: string | null;
  published_at?: string | null;
  created_at?: string | null;
}

/** Watched post with full post data (from GET /linkedin/comment-watch/list-with-posts) */
export interface WatchPostWithData extends WatchPostItem {
  post: WatchPostData | null;
}

/** Response from GET /linkedin/comment-watch/list-with-posts */
export interface ListWatchWithPostsResponse {
  success: boolean;
  posts: WatchPostWithData[];
  total: number;
}

/** Response from POST /linkedin/comment-watch/enable or /disable */
export interface EnableDisableResponse {
  success: boolean;
  message: string;
  post_id: string;
}

/** Single watcher run (from GET /linkedin/comment-watch/runs) */
export interface RunItem {
  id?: number;
  started_at?: string | null;
  finished_at?: string | null;
  status: string;
  total_posts: number;
  posts_ok: number;
  posts_failed: number;
  total_replies_posted: number;
  total_replies_failed: number;
  error_summary?: string | null;
}

/** Response from GET /linkedin/comment-watch/runs */
export interface ListRunsResponse {
  success: boolean;
  runs: RunItem[];
}

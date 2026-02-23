/**
 * Scheduled post from GET /shared/scheduling/posts?platform=linkedin
 */
export interface ScheduledPostItem {
  scheduled_post_id: string;
  platform: string;
  post_type: string;
  post_data: Record<string, unknown>;
  scheduled_time: string;
  scheduled_time_local?: string | null;
  scheduled_time_formatted?: string | null;
  status: string;
  file_path?: string | null;
  file_filename?: string | null;
  file_size?: number | null;
  published_post_id?: string | null;
  published_post_url?: string | null;
  error_message?: string | null;
  time_until_scheduled?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  published_at?: string | null;
  media?: {
    media_count: number;
    media_urls: Array<{
      media_id: string;
      public_url: string;
      media_type: string;
      filename?: string;
      file_size?: number;
      platform?: string;
    }>;
  } | null;
  [key: string]: unknown;
}

export interface ScheduledPostsResponse {
  user_id: string;
  scheduled_posts: ScheduledPostItem[];
  total: number;
  platform?: string | null;
}

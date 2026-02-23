/**
 * Personal profile post from GET /linkedin/posts/personal-profile
 * content may include postImages (Apify), postVideo, document, contentEntities, media, etc.
 */
export interface LinkedInPersonalPost {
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
  [key: string]: unknown;
}

export interface LinkedInPersonalPostsResponse {
  success: boolean;
  message: string;
  linkedin_user_id?: string;
  posts: LinkedInPersonalPost[];
  posts_count: number;
  source?: "database" | "apify";
  force_refresh?: boolean;
  error?: string;
}

/**
 * Organization post from GET /linkedin/organization-posts/organization/{organization_id}
 * Same shape as LinkedInPersonalPost for unified handling.
 */
export interface LinkedInOrganizationPost {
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
  [key: string]: unknown;
}

/** Same top-level shape as LinkedInPersonalPostsResponse. */
export interface LinkedInOrganizationPostsResponse {
  success: boolean;
  message: string;
  linkedin_user_id?: string;
  posts: LinkedInOrganizationPost[];
  posts_count: number;
  source?: "database" | "api";
  force_refresh?: boolean;
  error?: string;
}

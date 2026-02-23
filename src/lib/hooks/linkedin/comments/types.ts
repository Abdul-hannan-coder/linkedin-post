/** Single comment from GET /linkedin/personal-profile-posting/post/{post_id}/comments */
export interface LinkedInComment {
  comment_id: string;
  comment_urn?: string | null;
  author_urn?: string | null;
  text: string;
  like_count?: number;
  created_at?: string | null;
  last_modified_at?: string | null;
  replies?: LinkedInComment[];
  replies_count?: number;
}

/** Response from GET comments */
export interface GetCommentsResponse {
  success: boolean;
  message: string;
  post_id?: string;
  post_urn?: string;
  comments: LinkedInComment[];
  total: number;
  source?: string;
}

/** Request for AI reply generation */
export interface GenerateRepliesRequest {
  post_id: string;
  comments: Array<{
    comment_id: string;
    comment_text: string;
    author_name?: string | null;
  }>;
  post_context?: string | null;
  page_id?: string | null;
}

/** Single generated reply */
export interface GeneratedReplyItem {
  comment_id: string;
  comment_text: string;
  author_name: string;
  generated_reply: string;
  confidence: number;
}

/** Response from POST /linkedin/comment-reply/generate */
export interface GenerateRepliesResponse {
  success: boolean;
  message: string;
  generated_replies: GeneratedReplyItem[];
  total_generated: number;
}

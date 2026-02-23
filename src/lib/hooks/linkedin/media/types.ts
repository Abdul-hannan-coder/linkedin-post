/**
 * Media item from GET /media?platform=linkedin
 */
export interface MediaItem {
  media_id: string;
  media_type: "image" | "video";
  platform?: string | null;
  public_url: string;
  filename?: string | null;
  file_size?: number | null;
  status?: string | null;
  uploaded_at: string;
  expires_at?: string | null;
}

export interface MediaListResponse {
  success: boolean;
  media: MediaItem[];
  total: number;
  limit: number;
  offset: number;
}

export interface MediaUploadResponse {
  success: boolean;
  message: string;
  media_id?: string;
  public_url?: string;
  filename?: string;
  file_size?: number;
  media_type?: string;
  platform?: string;
}

export interface BulkMediaUploadResponse {
  success: boolean;
  message: string;
  uploaded_count: number;
  failed_count?: number;
  media_ids?: string[];
  results?: Array<{ media_id?: string; success?: boolean; error?: string }>;
  errors?: string[];
}

export interface BulkDeleteResponse {
  success: boolean;
  deleted_count: number;
  failed_count: number;
  errors?: string[];
}

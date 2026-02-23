import { apiFetch } from "../../../apiClient";
import { getCachedValue, setCachedValue, clearCachedValue } from "../../../cache";
import { API_ENDPOINTS } from "../../../config";
import type {
  MediaListResponse,
  MediaUploadResponse,
  BulkMediaUploadResponse,
  BulkDeleteResponse,
} from "./types";

const PLATFORM = "linkedin";
const CACHE_KEY = "linkedin_media_list:v1";
const CACHE_TTL_MS = 1000 * 60 * 2; // 2 minutes

export async function fetchLinkedInMedia(options?: {
  media_type?: "image" | "video";
  limit?: number;
  offset?: number;
  forceRefresh?: boolean;
}): Promise<MediaListResponse> {
  const limit = options?.limit ?? 50;
  const offset = options?.offset ?? 0;
  const forceRefresh = options?.forceRefresh === true;
  const cacheKey = `${CACHE_KEY}:${options?.media_type ?? "all"}:${limit}:${offset}`;

  if (!forceRefresh) {
    const cached = getCachedValue<MediaListResponse>(cacheKey);
    if (cached) return cached;
  }

  const params = new URLSearchParams();
  params.append("platform", PLATFORM);
  params.append("limit", String(limit));
  params.append("offset", String(offset));
  if (options?.media_type) params.append("media_type", options.media_type);
  const url = `${API_ENDPOINTS.MEDIA.LIST}?${params.toString()}`;
  const data = await apiFetch<MediaListResponse>(url, { method: "GET" }, { withAuth: true });

  if (data?.success && Array.isArray(data?.media)) {
    setCachedValue(cacheKey, data, CACHE_TTL_MS);
  } else {
    clearCachedValue(cacheKey);
  }

  return data;
}

export async function uploadLinkedInMedia(form: FormData): Promise<MediaUploadResponse | BulkMediaUploadResponse> {
  form.set("platform", PLATFORM);
  const url = "/media/upload";
  const data = await apiFetch<MediaUploadResponse | BulkMediaUploadResponse>(url, {
    method: "POST",
    body: form,
  }, { withAuth: true });
  clearCachedValue(CACHE_KEY);
  return data;
}

export async function bulkDeleteLinkedInMedia(mediaIds: string[]): Promise<BulkDeleteResponse> {
  const url = API_ENDPOINTS.MEDIA.BULK_DELETE;
  const data = await apiFetch<BulkDeleteResponse>(url, {
    method: "DELETE",
    body: JSON.stringify({ media_ids: mediaIds }),
    headers: { "Content-Type": "application/json" },
  }, { withAuth: true });
  clearCachedValue(CACHE_KEY);
  return data;
}

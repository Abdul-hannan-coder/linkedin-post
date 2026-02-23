import { apiFetch } from "../../../apiClient";
import { API_ENDPOINTS } from "../../../config";

export interface TextPostRequest {
  text: string;
  visibility?: "PUBLIC" | "CONNECTIONS";
  scheduled_time?: string | null;
}

export interface TextPostResponse {
  success?: boolean;
  message?: string;
  post_id?: string;
  post_url?: string;
  posted_at?: string;
  id?: string;
  created_time?: string;
}

/**
 * Create personal profile text post.
 * Backend: POST /linkedin/text-post
 */
export async function createPersonalTextPost(
  request: TextPostRequest
): Promise<TextPostResponse> {
  const url = "/linkedin/text-post";
  return apiFetch<TextPostResponse>(
    url,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: request.text,
        visibility: request.visibility ?? "PUBLIC",
        scheduled_time: request.scheduled_time ?? undefined,
      }),
    },
    { withAuth: true }
  );
}

/**
 * Create organization text post.
 * Backend: POST /linkedin/organization-posting/text/organization/{organization_id}
 */
export async function createOrganizationTextPost(
  organizationId: string,
  request: TextPostRequest
): Promise<TextPostResponse> {
  const url = `${API_ENDPOINTS.LINKEDIN.POSTING.ORG_TEXT}/${encodeURIComponent(organizationId)}`;
  return apiFetch<TextPostResponse>(
    url,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: request.text,
        visibility: request.visibility ?? "PUBLIC",
      }),
    },
    { withAuth: true }
  );
}

/** Personal image post: FormData image_id, text?, visibility, scheduled_time? */
export async function createPersonalImagePost(form: FormData): Promise<TextPostResponse> {
  return apiFetch<TextPostResponse>("/linkedin/image-post", { method: "POST", body: form }, { withAuth: true });
}

/** Personal video post: FormData video_id, title?, text?, visibility, scheduled_time? */
export async function createPersonalVideoPost(form: FormData): Promise<TextPostResponse> {
  return apiFetch<TextPostResponse>("/linkedin/video-post", { method: "POST", body: form }, { withAuth: true });
}

/** Personal carousel: FormData image_ids (comma-separated), text?, visibility, scheduled_time? */
export async function createPersonalCarouselPost(form: FormData): Promise<TextPostResponse> {
  return apiFetch<TextPostResponse>("/linkedin/carousel-post", { method: "POST", body: form }, { withAuth: true });
}

/** Organization image post: JSON media_id, text?, visibility */
export async function createOrganizationImagePost(
  organizationId: string,
  request: { media_id: string; text?: string; visibility?: string }
): Promise<TextPostResponse> {
  const url = `${API_ENDPOINTS.LINKEDIN.POSTING.ORG_IMAGE}/${encodeURIComponent(organizationId)}`;
  return apiFetch<TextPostResponse>(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      media_id: request.media_id,
      text: request.text ?? undefined,
      visibility: request.visibility ?? "PUBLIC",
    }),
  }, { withAuth: true });
}

/** Organization video post: JSON media_id, text?, visibility */
export async function createOrganizationVideoPost(
  organizationId: string,
  request: { media_id: string; text?: string; visibility?: string }
): Promise<TextPostResponse> {
  const url = `${API_ENDPOINTS.LINKEDIN.POSTING.ORG_VIDEO}/${encodeURIComponent(organizationId)}`;
  return apiFetch<TextPostResponse>(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      media_id: request.media_id,
      text: request.text ?? undefined,
      visibility: request.visibility ?? "PUBLIC",
    }),
  }, { withAuth: true });
}

/** Organization carousel: JSON media_ids (array), text?, visibility */
export async function createOrganizationCarouselPost(
  organizationId: string,
  request: { media_ids: string[]; text?: string; visibility?: string }
): Promise<TextPostResponse> {
  const url = `${API_ENDPOINTS.LINKEDIN.POSTING.ORG_CAROUSEL}/${encodeURIComponent(organizationId)}`;
  return apiFetch<TextPostResponse>(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      media_ids: request.media_ids,
      text: request.text ?? undefined,
      visibility: request.visibility ?? "PUBLIC",
    }),
  }, { withAuth: true });
}

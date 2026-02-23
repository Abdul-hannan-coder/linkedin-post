import { apiFetch } from "../../../apiClient";
import { API_ENDPOINTS } from "../../../config";

export interface IdeaToPostResponse {
  headline: string;
  post_text: string;
  image_url?: string | null;
  media_id?: string | null;
}

export interface EnhanceContentResponse {
  content: string;
}

export interface MediaToContentResponse {
  headline: string;
  post_text: string;
  hashtags: string[];
}

export interface ContentToImageResponse {
  image_url: string;
  media_id?: string | null;
}

export interface EditImageResponse {
  image_url: string;
  media_id: string;
}

/**
 * Generate post from idea. Optional page_id for organization persona.
 */
export async function ideaToPost(
  postIdea: string,
  options?: { pageId?: string | null; userRequirements?: string | null }
): Promise<IdeaToPostResponse> {
  const params = new URLSearchParams();
  if (options?.pageId) params.append("page_id", options.pageId);
  const url = `${API_ENDPOINTS.LINKEDIN.CONTENT_GENERATOR.IDEA_TO_POST}?${params.toString()}`;
  return apiFetch<IdeaToPostResponse>(
    url,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        post_idea: postIdea,
        user_requirements: options?.userRequirements ?? undefined,
      }),
    },
    { withAuth: true }
  );
}

/**
 * Enhance content. Optional page_id, regenerate loads from DB.
 */
export async function enhanceContent(
  options: {
    content?: string | null;
    userRequirements?: string | null;
    pageId?: string | null;
    regenerate?: boolean;
  }
): Promise<EnhanceContentResponse> {
  const params = new URLSearchParams();
  if (options.pageId) params.append("page_id", options.pageId);
  if (options.regenerate) params.append("regenerate", "true");
  const url = `${API_ENDPOINTS.LINKEDIN.CONTENT_GENERATOR.ENHANCE_CONTENT}?${params.toString()}`;
  return apiFetch<EnhanceContentResponse>(
    url,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        content: options.content ?? undefined,
        user_requirements: options.userRequirements ?? undefined,
      }),
    },
    { withAuth: true }
  );
}

/**
 * Generate post content from image URL.
 */
export async function imageToContent(
  imageUrl: string,
  options?: { pageId?: string | null; userRequirements?: string | null }
): Promise<MediaToContentResponse> {
  const params = new URLSearchParams();
  if (options?.pageId) params.append("page_id", options.pageId);
  const url = `${API_ENDPOINTS.LINKEDIN.CONTENT_GENERATOR.IMAGE_TO_CONTENT}?${params.toString()}`;
  return apiFetch<MediaToContentResponse>(
    url,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        image_url: imageUrl,
        user_requirements: options?.userRequirements ?? undefined,
      }),
    },
    { withAuth: true }
  );
}

/**
 * Generate post content from video URL.
 */
export async function videoToContent(
  videoUrl: string,
  options?: { pageId?: string | null; userRequirements?: string | null }
): Promise<MediaToContentResponse> {
  const params = new URLSearchParams();
  if (options?.pageId) params.append("page_id", options.pageId);
  const url = `${API_ENDPOINTS.LINKEDIN.CONTENT_GENERATOR.VIDEO_TO_CONTENT}?${params.toString()}`;
  return apiFetch<MediaToContentResponse>(
    url,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        video_url: videoUrl,
        user_requirements: options?.userRequirements ?? undefined,
      }),
    },
    { withAuth: true }
  );
}

/**
 * Generate an image from post content. Optional page_id, user_requirements (style, mood, etc.).
 */
export async function contentToImage(
  content: string,
  options?: { pageId?: string | null; userRequirements?: string | null }
): Promise<ContentToImageResponse> {
  const params = new URLSearchParams();
  if (options?.pageId) params.append("page_id", options.pageId);
  const url = `${API_ENDPOINTS.LINKEDIN.CONTENT_GENERATOR.CONTENT_TO_IMAGE}?${params.toString()}`;
  return apiFetch<ContentToImageResponse>(
    url,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        content: content.trim(),
        user_requirements: options?.userRequirements ?? undefined,
      }),
    },
    { withAuth: true }
  );
}

/**
 * Edit an image: previous_image_url + user_requirements (e.g. change color, add text). Optional reference_content.
 */
export async function editImage(
  previousImageUrl: string,
  userRequirements: string,
  options?: { pageId?: string | null; referenceContent?: string | null }
): Promise<EditImageResponse> {
  const params = new URLSearchParams();
  if (options?.pageId) params.append("page_id", options.pageId);
  const url = `${API_ENDPOINTS.LINKEDIN.CONTENT_GENERATOR.EDIT_IMAGE}?${params.toString()}`;
  return apiFetch<EditImageResponse>(
    url,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        previous_image_url: previousImageUrl.trim(),
        user_requirements: userRequirements.trim(),
        reference_content: options?.referenceContent ?? undefined,
      }),
    },
    { withAuth: true }
  );
}

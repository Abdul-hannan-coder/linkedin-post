/**
 * LinkedIn token API types.
 * Matches backend LinkedInTokenResponse: { success, message, data }.
 */

export interface LinkedInTokenResponse {
  success: boolean;
  message: string;
  data?: Record<string, unknown> | null;
}

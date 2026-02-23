/**
 * LinkedIn user profile types from GET /linkedin/user-profile/
 */
export interface LinkedInUserProfile {
  sub?: string;
  name?: string | null;
  given_name?: string | null;
  family_name?: string | null;
  email?: string | null;
  email_verified?: boolean | null;
  picture?: string | null;
  vanity_name?: string | null;
  profile_url?: string | null;
  locale?: { country?: string; language?: string } | null;
  [key: string]: unknown;
}

export interface LinkedInUserProfileResponse {
  success: boolean;
  message: string;
  profile?: LinkedInUserProfile | null;
  source?: string | null;
  last_updated?: string | null;
  error?: string | null;
}

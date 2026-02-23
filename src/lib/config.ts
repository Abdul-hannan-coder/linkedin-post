/**
 * Application Configuration - LinkedIn Postsiva
 *
 * Environment Variables:
 * - NEXT_PUBLIC_API_BASE_URL: Backend API base URL (default: http://localhost:8000)
 * - NEXT_PUBLIC_FRONTEND_URL: Frontend URL for OAuth callbacks
 */

const getApiBaseUrl = (): string =>
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

export const API_BASE_URL = getApiBaseUrl();

/**
 * API Endpoints - All LinkedIn routes are under /linkedin prefix
 */
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: "/auth/login",
    SIGNUP: "/auth/signup",
    ME: "/auth/me",
    REFRESH: "/auth/refresh",
    LOGOUT: "/auth/logout",
    FORGOT_PASSWORD: "/auth/forgot-password",
    RESET_PASSWORD: "/auth/reset-password",
    VERIFY_EMAIL: "/auth/verify-email",
    RESEND_VERIFICATION: "/auth/resend-verification-email",
    CHANGE_PASSWORD: "/auth/change-password",
    PROFILE: "/auth/profile",
    GOOGLE_LOGIN: "/auth/google/login",
    GOOGLE_CALLBACK: "/auth/google/callback",
  },

  // LinkedIn (all under /linkedin prefix)
  LINKEDIN: {
    AUTH: {
      CREATE_TOKEN: "/linkedin/create-token",
      GET_TOKEN: "/linkedin/get-token",
      REFRESH_TOKEN: "/linkedin/refresh-token",
      DELETE_TOKEN: "/linkedin/delete-token",
      OAUTH_CALLBACK: "/linkedin/oauth/callback",
    },
    USER_PROFILE: "/linkedin/user-profile/",
    ORGANIZATIONS: "/linkedin/organizations/",
    PERSONA: {
      BUILD: "/linkedin/persona/build",
      GET: "/linkedin/persona/",
      DELETE: "/linkedin/persona/",
    },
    ORGANIZATION_PERSONA: {
      BUILD: "/linkedin/organization-persona/build",
      GET: "/linkedin/organization-persona/",
      DELETE: "/linkedin/organization-persona/",
    },
    CONTENT_GENERATOR: {
      IDEA_TO_POST: "/linkedin/content-generator/idea-to-post",
      ENHANCE_CONTENT: "/linkedin/content-generator/enhance-content",
      IMAGE_TO_CONTENT: "/linkedin/content-generator/image-to-content",
      VIDEO_TO_CONTENT: "/linkedin/content-generator/video-to-content",
      CONTENT_TO_IMAGE: "/linkedin/content-generator/content-to-image",
      EDIT_IMAGE: "/linkedin/content-generator/edit-image",
    },
    POSTS: {
      PERSONAL_PROFILE: "/linkedin/posts/personal-profile",
      PERSONAL_STATS: "/linkedin/posts",
      ORGANIZATION: "/linkedin/organization-posts/organization",
      ORGANIZATION_STATS: "/linkedin/organization-posts",
    },
    POSTING: {
      PERSONAL_TEXT: "/linkedin/personal-profile-posting/text-post/",
      PERSONAL_IMAGE: "/linkedin/personal-profile-posting/image-post/",
      PERSONAL_CAROUSEL: "/linkedin/personal-profile-posting/carousel-post/",
      PERSONAL_VIDEO: "/linkedin/personal-profile-posting/video-post/",
      ORG_TEXT: "/linkedin/organization-posting/text/organization",
      ORG_IMAGE: "/linkedin/organization-posting/image/organization",
      ORG_VIDEO: "/linkedin/organization-posting/video/organization",
      ORG_CAROUSEL: "/linkedin/organization-posting/carousel/organization",
      ORG_COMMENT: "/linkedin/organization-posting/comment/organization",
    },
    MEDIA: {
      UPLOAD_IMAGE: "/linkedin/media/image/upload",
      UPLOAD_IMAGES: "/linkedin/media/images/upload",
      UPLOAD_VIDEO: "/linkedin/media/video/upload",
      GET: "/linkedin/media",
      DELETE: "/linkedin/media",
    },
    COMMENT_REPLY: {
      GENERATE: "/linkedin/comment-reply/generate",
    },
    COMMENTS: {
      GET: "/linkedin/personal-profile-posting/post",
      REPLY: "/linkedin/personal-profile-posting/post",
    },
    SYSTEM_PROMPT: {
      PERSONAL: {
        GENERATE: "/linkedin/system-prompt/generate",
        GET: "/linkedin/system-prompt/",
        LIST: "/linkedin/system-prompt/",
        DELETE: "/linkedin/system-prompt/",
      },
      ORGANIZATION: {
        GENERATE: "/linkedin/system-prompt/organization/generate",
        GET: "/linkedin/system-prompt/organization/",
        LIST: "/linkedin/system-prompt/organization/",
        DELETE: "/linkedin/system-prompt/organization/",
      },
    },
  },

  TIER: {
    GET_TIERS: "/tiers",
    USAGE: "/usage",
    ORDERS: "/orders",
  },

  MEDIA: {
    LIST: "/media",
    BULK_DELETE: "/media/bulk",
  },

  SCHEDULING: {
    POSTS: "/shared/scheduling/posts",
  },

  WORKSPACES: {
    LIST: "/workspaces",
    GET: (id: string) => `/workspaces/${id}`,
    CREATE: "/workspaces",
    UPDATE: (id: string) => `/workspaces/${id}`,
    DELETE: (id: string) => `/workspaces/${id}`,
    MEMBERS: {
      LIST: (id: string) => `/workspaces/${id}/members`,
      ADD: (id: string) => `/workspaces/${id}/members`,
      UPDATE: (id: string, userId: string) => `/workspaces/${id}/members/${userId}`,
      REMOVE: (id: string, userId: string) => `/workspaces/${id}/members/${userId}`,
    },
  },

  ROLES: {
    LIST: "/roles",
    GET: (id: number) => `/roles/${id}`,
  },
} as const;

export function buildApiUrl(endpoint: string): string {
  if (endpoint.startsWith("http://") || endpoint.startsWith("https://")) {
    return endpoint;
  }
  return `${API_BASE_URL}${endpoint}`;
}

export function buildGoogleOAuthLoginUrl(redirectUri: string, origin?: string): string {
  const url = new URL(`${API_BASE_URL}${API_ENDPOINTS.AUTH.GOOGLE_LOGIN}`);
  url.searchParams.set("redirect_uri", redirectUri);
  if (origin) {
    url.searchParams.set("origin", origin);
  } else if (typeof window !== "undefined") {
    url.searchParams.set("origin", window.location.origin);
  } else {
    url.searchParams.set("origin", "http://localhost:3000");
  }
  return url.toString();
}

export const FRONTEND_URLS = {
  HOME: "/",
  LOGIN: "/login",
  SIGNUP: "/signup",
  FORGOT_PASSWORD: "/forgot-password",
  RESET_PASSWORD: "/reset-password",
  VERIFY_EMAIL: "/verify-email",
  DASHBOARD: "/dashboard",
  LINKEDIN_CONNECT: "/linkedin-connect",
  GOOGLE_CALLBACK: "/auth/google/callback",
} as const;

export function getFrontendCallbackUrl(): string {
  return FRONTEND_URLS.GOOGLE_CALLBACK;
}

export const STORAGE_KEYS = {
  ACCESS_TOKEN: "postsiva_access_token",
  REFRESH_TOKEN: "postsiva_refresh_token",
  USER_INFO: "postsiva_user",
} as const;

/** WhatsApp business number that users message to for posting (can override via env) */
export const WHATSAPP_BUSINESS_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_BUSINESS_NUMBER || "+923157349862";

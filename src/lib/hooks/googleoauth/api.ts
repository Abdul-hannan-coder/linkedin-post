import { setAccessToken, setUserInfo } from "../../apiClient";
import { buildGoogleOAuthLoginUrl, getFrontendCallbackUrl } from "../../config";
import type { GoogleAuthResponse } from "./types";

/**
 * Build the Google login URL (backend). Frontend redirects the browser to this URL.
 */
export function buildGoogleLoginUrl(): string {
  const redirectUri = getFrontendCallbackUrl();
  return buildGoogleOAuthLoginUrl(redirectUri);
}

/**
 * Handle Google callback query params after backend redirects here with:
 *   ?token=...&user=...&email=...&success=true
 *
 * Stores the access token and returns the redirect path.
 * With the new workspace-first flow we ALWAYS go to /select-workspace after auth.
 */
export async function handleGoogleCallbackFromSearch(
  search: string
): Promise<{ response: GoogleAuthResponse; redirectPath: string } | null> {
  if (typeof window === "undefined") return null;

  const params = new URLSearchParams(search);
  const token = params.get("token");
  const email = params.get("email");
  const username = params.get("user");
  const success = params.get("success");

  if (!token || success !== "true" || !email || !username) {
    return null;
  }

  const user = {
    id: "",
    email,
    username,
    full_name: null as string | null,
    profile_picture: null as string | null,
  };

  setAccessToken(token);
  setUserInfo(user);

  const response: GoogleAuthResponse = {
    access_token: token,
    token_type: "bearer",
    user,
  };

  // Workspace-first flow: always send user to workspace selection.
  // LinkedIn connection happens later when they enter the app.
  return { response, redirectPath: "/select-workspace" };
}

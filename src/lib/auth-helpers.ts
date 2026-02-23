import { clearCachedByPrefix, clearCachedValue } from "./cache";
import { STORAGE_KEYS } from "./config";
import { AUTH_USER_CACHE_KEY } from "./hooks/auth/api";

export function clearSessionData() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
  localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
  localStorage.removeItem(STORAGE_KEYS.USER_INFO);
  localStorage.removeItem("postsiva_subscription");
  clearCachedValue(AUTH_USER_CACHE_KEY);
  const prefixesToClear = ["linkedin_", "usage:v1:", "platform_tiers:v1:", "postsiva_"];
  prefixesToClear.forEach((prefix) => clearCachedByPrefix(prefix));
}

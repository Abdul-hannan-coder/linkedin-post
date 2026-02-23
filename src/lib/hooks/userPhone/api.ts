import { apiFetch } from "../../apiClient";
import { getCachedValue, setCachedValue, clearCachedValue } from "../../cache";

export interface UserPhoneResponse {
  success: boolean;
  message?: string;
  data?: {
    user_id: string;
    phone_number: string;
    created_at?: string;
    updated_at?: string;
  };
  error?: string;
}

const PHONE_CACHE_KEY = "user_phone:v1";
const PHONE_TTL_MS = 1000 * 60 * 15; // 15 minutes

export async function getUserPhone(options?: { forceRefresh?: boolean }): Promise<UserPhoneResponse> {
  const forceRefresh = options?.forceRefresh === true;

  if (!forceRefresh) {
    const cached = getCachedValue<UserPhoneResponse>(PHONE_CACHE_KEY);
    if (cached) return cached;
  }

  const data = await apiFetch<UserPhoneResponse>("/user/phone/me", { method: "GET" }, { withAuth: true });
  if (data?.success) setCachedValue(PHONE_CACHE_KEY, data, PHONE_TTL_MS);
  return data;
}

export async function setUserPhone(phoneNumber: string): Promise<UserPhoneResponse> {
  const result = await apiFetch<UserPhoneResponse>(
    "/user/phone/me",
    {
      method: "PUT",
      body: JSON.stringify({ phone_number: phoneNumber }),
    },
    { withAuth: true }
  );
  if (result?.success) clearCachedValue(PHONE_CACHE_KEY);
  return result;
}

export async function deleteUserPhone(): Promise<UserPhoneResponse> {
  const result = await apiFetch<UserPhoneResponse>("/user/phone/me", { method: "DELETE" }, { withAuth: true });
  if (result?.success) clearCachedValue(PHONE_CACHE_KEY);
  return result;
}

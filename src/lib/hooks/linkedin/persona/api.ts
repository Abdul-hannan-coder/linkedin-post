import { apiFetch } from "../../../apiClient";
import { getCachedValue, setCachedValue, clearCachedValue } from "../../../cache";
import { API_ENDPOINTS } from "../../../config";
import type { PersonaResponse, PersonaDataResponse } from "./types";

const PERSONAL_CACHE_KEY = "linkedin_personal_persona:v1";
const ORG_CACHE_PREFIX = "linkedin_org_persona:";
const CACHE_TTL_MS = 1000 * 60 * 10; // 10 minutes

export async function buildPersonalPersona(options?: {
  max_posts?: number;
}): Promise<PersonaResponse> {
  const max_posts = options?.max_posts ?? 50;
  const params = new URLSearchParams();
  params.append("max_posts", String(max_posts));
  const url = `${API_ENDPOINTS.LINKEDIN.PERSONA.BUILD}?${params.toString()}`;
  const data = await apiFetch<PersonaResponse>(url, { method: "POST" }, { withAuth: true });
  clearCachedValue(PERSONAL_CACHE_KEY);
  return data;
}

export async function fetchPersonalPersona(options?: {
  forceRefresh?: boolean;
}): Promise<PersonaDataResponse> {
  if (!options?.forceRefresh) {
    const cached = getCachedValue<PersonaDataResponse>(PERSONAL_CACHE_KEY);
    if (cached) return cached;
  }

  const url = API_ENDPOINTS.LINKEDIN.PERSONA.GET;
  const data = await apiFetch<PersonaDataResponse>(url, { method: "GET" }, { withAuth: true });

  if (data?.success && data?.data) {
    setCachedValue(PERSONAL_CACHE_KEY, data, CACHE_TTL_MS);
  } else {
    clearCachedValue(PERSONAL_CACHE_KEY);
  }

  return data;
}

export async function deletePersonalPersona(): Promise<PersonaResponse> {
  const url = API_ENDPOINTS.LINKEDIN.PERSONA.DELETE;
  const data = await apiFetch<PersonaResponse>(url, { method: "DELETE" }, { withAuth: true });
  clearCachedValue(PERSONAL_CACHE_KEY);
  return data;
}

export async function buildOrganizationPersona(
  pageId: string,
  options?: { max_posts?: number }
): Promise<PersonaResponse> {
  const max_posts = options?.max_posts ?? 50;
  const params = new URLSearchParams();
  params.append("page_id", pageId);
  params.append("max_posts", String(max_posts));
  const url = `${API_ENDPOINTS.LINKEDIN.ORGANIZATION_PERSONA.BUILD}?${params.toString()}`;
  const data = await apiFetch<PersonaResponse>(url, { method: "POST" }, { withAuth: true });
  clearCachedValue(`${ORG_CACHE_PREFIX}${pageId}`);
  return data;
}

export async function fetchOrganizationPersona(
  pageId: string,
  options?: { forceRefresh?: boolean }
): Promise<PersonaDataResponse> {
  const cacheKey = `${ORG_CACHE_PREFIX}${pageId}`;
  if (!options?.forceRefresh) {
    const cached = getCachedValue<PersonaDataResponse>(cacheKey);
    if (cached) return cached;
  }

  const params = new URLSearchParams();
  params.append("page_id", pageId);
  const url = `${API_ENDPOINTS.LINKEDIN.ORGANIZATION_PERSONA.GET}?${params.toString()}`;
  const data = await apiFetch<PersonaDataResponse>(url, { method: "GET" }, { withAuth: true });

  if (data?.success && data?.data) {
    setCachedValue(cacheKey, data, CACHE_TTL_MS);
  } else {
    clearCachedValue(cacheKey);
  }

  return data;
}

export async function deleteOrganizationPersona(pageId: string): Promise<PersonaResponse> {
  const params = new URLSearchParams();
  params.append("page_id", pageId);
  const url = `${API_ENDPOINTS.LINKEDIN.ORGANIZATION_PERSONA.DELETE}?${params.toString()}`;
  const data = await apiFetch<PersonaResponse>(url, { method: "DELETE" }, { withAuth: true });
  clearCachedValue(`${ORG_CACHE_PREFIX}${pageId}`);
  return data;
}

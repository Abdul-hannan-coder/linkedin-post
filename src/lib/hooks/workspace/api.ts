import { apiFetch, WORKSPACE_ID_KEY } from "@/lib/apiClient";
import { getCachedValue, setCachedValue, clearCachedValue } from "@/lib/cache";
import type {
  Workspace,
  WorkspaceMember,
  Role,
  WorkspaceCreate,
  WorkspaceUpdate,
  WorkspaceMemberAdd,
} from "./types";

export function getCurrentWorkspaceId(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(WORKSPACE_ID_KEY);
}

export function setCurrentWorkspaceId(workspaceId: string | null) {
  if (typeof window === "undefined") return;
  if (workspaceId) {
    localStorage.setItem(WORKSPACE_ID_KEY, workspaceId);
  } else {
    localStorage.removeItem(WORKSPACE_ID_KEY);
  }
}

const WORKSPACES_CACHE_KEY = "workspaces_list:v1";
const WORKSPACES_TTL_MS = 1000 * 60 * 30; // 30 minutes

export async function listWorkspaces(options?: { forceRefresh?: boolean }): Promise<Workspace[]> {
  const forceRefresh = options?.forceRefresh === true;

  if (!forceRefresh) {
    const cached = getCachedValue<Workspace[]>(WORKSPACES_CACHE_KEY);
    if (cached) return cached;
  }

  const data = await apiFetch<Workspace[]>("/workspaces", { method: "GET" }, { withAuth: true });
  if (Array.isArray(data)) setCachedValue(WORKSPACES_CACHE_KEY, data, WORKSPACES_TTL_MS);
  return data;
}

export async function getWorkspace(workspaceId: string): Promise<Workspace> {
  return apiFetch<Workspace>(`/workspaces/${workspaceId}`, { method: "GET" }, { withAuth: true });
}

export async function createWorkspace(data: WorkspaceCreate): Promise<Workspace> {
  const result = await apiFetch<Workspace>(
    "/workspaces",
    {
      method: "POST",
      body: JSON.stringify(data),
    },
    { withAuth: true }
  );
  clearCachedValue(WORKSPACES_CACHE_KEY);
  return result;
}

export async function updateWorkspace(
  workspaceId: string,
  data: WorkspaceUpdate
): Promise<Workspace> {
  const result = await apiFetch<Workspace>(
    `/workspaces/${workspaceId}`,
    {
      method: "PATCH",
      body: JSON.stringify(data),
    },
    { withAuth: true }
  );
  clearCachedValue(WORKSPACES_CACHE_KEY);
  return result;
}

export async function deleteWorkspace(workspaceId: string): Promise<void> {
  await apiFetch<void>(
    `/workspaces/${workspaceId}`,
    { method: "DELETE" },
    { withAuth: true }
  );
  clearCachedValue(WORKSPACES_CACHE_KEY);
}

export async function listWorkspaceMembers(workspaceId: string): Promise<WorkspaceMember[]> {
  return apiFetch<WorkspaceMember[]>(
    `/workspaces/${workspaceId}/members`,
    { method: "GET" },
    { withAuth: true }
  );
}

export async function addWorkspaceMember(
  workspaceId: string,
  data: WorkspaceMemberAdd
): Promise<WorkspaceMember> {
  return apiFetch<WorkspaceMember>(
    `/workspaces/${workspaceId}/members`,
    {
      method: "POST",
      body: JSON.stringify(data),
    },
    { withAuth: true }
  );
}

export async function updateWorkspaceMemberRole(
  workspaceId: string,
  userId: string,
  data: WorkspaceMemberAdd
): Promise<WorkspaceMember> {
  return apiFetch<WorkspaceMember>(
    `/workspaces/${workspaceId}/members/${userId}`,
    {
      method: "PATCH",
      body: JSON.stringify(data),
    },
    { withAuth: true }
  );
}

export async function removeWorkspaceMember(workspaceId: string, userId: string): Promise<void> {
  return apiFetch<void>(
    `/workspaces/${workspaceId}/members/${userId}`,
    { method: "DELETE" },
    { withAuth: true }
  );
}

export async function listRoles(): Promise<Role[]> {
  return apiFetch<Role[]>("/roles", { method: "GET" }, { withAuth: true });
}

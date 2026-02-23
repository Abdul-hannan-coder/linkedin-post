"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
} from "react";
import { fetchLinkedInOrganizations } from "../organizations/api";
import type { LinkedInOrganization } from "../organizations/types";

export type LinkedInMode = "personal" | "organization";

interface LinkedInContextType {
  mode: LinkedInMode;
  organizations: LinkedInOrganization[];
  selectedOrganizationId: string | null;
  previousOrganizationId: string | null;
  isFirstLoad: boolean;
  isLoading: boolean;
  error: string | null;
  fetchOrganizations: (forceRefresh?: boolean) => Promise<void>;
  setMode: (mode: LinkedInMode) => void;
  setSelectedOrganization: (orgId: string | null) => void;
  refreshOrganizations: () => Promise<void>;
  selectedOrganization: LinkedInOrganization | null;
}

const LinkedInContext = createContext<LinkedInContextType | undefined>(undefined);

const STORAGE_KEY_MODE = "linkedin_mode";
const STORAGE_KEY_ORG_ID = "linkedin_selected_org_id";

export function LinkedInProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mode, setModeState] = useState<LinkedInMode>("personal");
  const [organizations, setOrganizations] = useState<LinkedInOrganization[]>([]);
  const [selectedOrganizationId, setSelectedOrganizationId] = useState<string | null>(null);
  const [previousOrganizationId, setPreviousOrganizationId] = useState<string | null>(null);
  const [isFirstLoad, setIsFirstLoad] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const hasDoneInitialLoad = useRef(false);

  const fetchOrganizations = useCallback(async (forceRefresh = false) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetchLinkedInOrganizations({ forceRefresh: false });

      if (response.success && response.organizations) {
        const orgsData = response.organizations || [];
        setOrganizations(orgsData);

        // Auto-select first org if mode is organization and none selected
        if (mode === "organization" && orgsData.length > 0 && !selectedOrganizationId) {
          const savedOrgId = localStorage.getItem(STORAGE_KEY_ORG_ID);
          if (savedOrgId && orgsData.some((o) => o.page_id === savedOrgId)) {
            setSelectedOrganizationId(savedOrgId);
          } else {
            setSelectedOrganizationId(orgsData[0].page_id);
            localStorage.setItem(STORAGE_KEY_ORG_ID, orgsData[0].page_id);
          }
        }
      } else {
        setError(
          response.message || response.error || "Failed to load LinkedIn organizations"
        );
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : (err as { response?: { data?: { detail?: string } } })?.response
              ?.data?.detail || "Failed to load LinkedIn organizations";
      setError(errorMessage);
      console.error("Error fetching LinkedIn organizations:", err);
    } finally {
      setIsLoading(false);
    }
  }, [mode, selectedOrganizationId]);

  const setMode = useCallback(
    (newMode: LinkedInMode) => {
      setModeState(newMode);
      localStorage.setItem(STORAGE_KEY_MODE, newMode);
      
      if (newMode === "personal") {
        setSelectedOrganizationId(null);
        localStorage.removeItem(STORAGE_KEY_ORG_ID);
      } else if (newMode === "organization" && organizations.length > 0 && !selectedOrganizationId) {
        // Auto-select first org when switching to organization mode
        const savedOrgId = localStorage.getItem(STORAGE_KEY_ORG_ID);
        if (savedOrgId && organizations.some((o) => o.page_id === savedOrgId)) {
          setSelectedOrganizationId(savedOrgId);
        } else {
          setSelectedOrganizationId(organizations[0].page_id);
          localStorage.setItem(STORAGE_KEY_ORG_ID, organizations[0].page_id);
        }
      }
      
      if (isFirstLoad) {
        setIsFirstLoad(false);
      }
    },
    [organizations, selectedOrganizationId, isFirstLoad]
  );

  const setSelectedOrganization = useCallback(
    (orgId: string | null) => {
      setPreviousOrganizationId(selectedOrganizationId);
      setSelectedOrganizationId(orgId);
      if (orgId) {
        localStorage.setItem(STORAGE_KEY_ORG_ID, orgId);
      } else {
        localStorage.removeItem(STORAGE_KEY_ORG_ID);
      }
      if (isFirstLoad) {
        setIsFirstLoad(false);
      }
    },
    [selectedOrganizationId, isFirstLoad]
  );

  const refreshOrganizations = useCallback(async () => {
    await fetchOrganizations(true);
  }, [fetchOrganizations]);

  // Load saved mode and org ID from localStorage on mount
  useEffect(() => {
    const savedMode = localStorage.getItem(STORAGE_KEY_MODE) as LinkedInMode | null;
    if (savedMode === "personal" || savedMode === "organization") {
      setModeState(savedMode);
    }
    const savedOrgId = localStorage.getItem(STORAGE_KEY_ORG_ID);
    if (savedOrgId) {
      setSelectedOrganizationId(savedOrgId);
    }
  }, []);

  // Mark first load as complete after mode/org is set and initial data fetch has started
  useEffect(() => {
    if ((mode === "personal" || (mode === "organization" && selectedOrganizationId)) && isFirstLoad && !hasDoneInitialLoad.current) {
      hasDoneInitialLoad.current = true;
      const timer = setTimeout(() => {
        setIsFirstLoad(false);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [mode, selectedOrganizationId, isFirstLoad]);

  // Fetch organizations on mount
  useEffect(() => {
    fetchOrganizations(false);
  }, [fetchOrganizations]);

  const selectedOrganization = organizations.find((o) => o.page_id === selectedOrganizationId) || null;

  return (
    <LinkedInContext.Provider
      value={{
        mode,
        organizations,
        selectedOrganizationId,
        previousOrganizationId,
        isFirstLoad,
        isLoading,
        error,
        fetchOrganizations,
        setMode,
        setSelectedOrganization,
        refreshOrganizations,
        selectedOrganization,
      }}
    >
      {children}
    </LinkedInContext.Provider>
  );
}

export function useLinkedInContext() {
  const context = useContext(LinkedInContext);
  if (context === undefined) {
    throw new Error(
      "useLinkedInContext must be used within a LinkedInProvider"
    );
  }
  return context;
}

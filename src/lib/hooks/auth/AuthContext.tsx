"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { getRefreshToken } from "../../apiClient";
import { clearSessionData } from "../../auth-helpers";
import { STORAGE_KEYS } from "../../config";
import { loginRequest, fetchCurrentUser, logoutRequest } from "./api";
import { fetchLinkedInToken } from "../linkedin/token/api";
import type { AuthUser, LoginPayload } from "./types";

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  isHydrated: boolean;
  error: string | null;
  hasLinkedInToken: boolean;
  linkedInTokenChecked: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  logout: () => Promise<void>;
  checkLinkedInToken: (forceRefresh?: boolean) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasLinkedInToken, setHasLinkedInToken] = useState(false);
  const [linkedInTokenChecked, setLinkedInTokenChecked] = useState(false);

  const checkLinkedInTokenStatus = useCallback(async (forceRefresh?: boolean): Promise<boolean> => {
    try {
      const res = await fetchLinkedInToken({ forceRefresh: forceRefresh === true });
      const hasToken =
        res.success === true &&
        res.data != null &&
        Object.keys(res.data).length > 0 &&
        !(res.data as { requires_linkedin_connection?: boolean }).requires_linkedin_connection;
      setHasLinkedInToken(hasToken);
      // Mark as checked — this was a workspace-aware check
      setLinkedInTokenChecked(true);
      return hasToken;
    } catch {
      setHasLinkedInToken(false);
      setLinkedInTokenChecked(true);
      return false;
    }
  }, []);

  useEffect(() => {
    const initializeSession = async () => {
      try {
        setIsLoading(true);
        const accessToken = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
        if (!accessToken) {
          setIsHydrated(true);
          return;
        }
        const currentUser = await fetchCurrentUser();
        setUser(currentUser);
        const hasToken = await checkLinkedInTokenStatus();
        setHasLinkedInToken(hasToken);
      } catch {
        localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
        localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
        localStorage.removeItem(STORAGE_KEYS.USER_INFO);
        setUser(null);
        setHasLinkedInToken(false);
      } finally {
        setIsHydrated(true);
        setIsLoading(false);
      }
    };
    initializeSession();
  }, [checkLinkedInTokenStatus]);

  const login = useCallback(
    async (payload: LoginPayload) => {
      try {
        setIsLoading(true);
        setError(null);
        await loginRequest(payload);
        const currentUser = await fetchCurrentUser({ forceRefresh: false });
        setUser(currentUser);
        // Redirect to workspace selection first
        router.push("/select-workspace");
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Login failed";
        setError(errorMessage);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [router]
  );

  const logout = useCallback(async () => {
    setUser(null);
    setHasLinkedInToken(false);
    setError(null);
    const refreshToken = getRefreshToken();
    try {
      await logoutRequest(refreshToken);
    } catch {
      // ignore so user still gets logged out locally
    }
    clearSessionData();
    router.push("/login");
  }, [router]);

  const value: AuthContextType = {
    user,
    isLoading,
    isHydrated,
    error,
    hasLinkedInToken,
    linkedInTokenChecked,
    login,
    logout,
    checkLinkedInToken: checkLinkedInTokenStatus,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuthContext must be used within AuthProvider");
  }
  return context;
}

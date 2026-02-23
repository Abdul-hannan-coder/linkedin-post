"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import type { Workspace } from "./types";
import {
  listWorkspaces,
  getCurrentWorkspaceId,
  setCurrentWorkspaceId,
} from "./api";
import { useAuthContext } from "../auth/AuthContext";

interface WorkspaceContextType {
  workspaces: Workspace[];
  currentWorkspace: Workspace | null;
  isLoading: boolean;
  error: string | null;
  setCurrentWorkspace: (workspace: Workspace | null) => void;
  refreshWorkspaces: () => Promise<void>;
}

const WorkspaceContext = createContext<WorkspaceContextType | undefined>(undefined);

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuthContext();
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [currentWorkspace, setCurrentWorkspaceState] = useState<Workspace | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadWorkspaces = useCallback(async () => {
    if (!user) {
      setWorkspaces([]);
      setCurrentWorkspaceState(null);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      const data = await listWorkspaces();
      setWorkspaces(data);

      // Try to restore current workspace from storage
      const storedWorkspaceId = getCurrentWorkspaceId();
      if (storedWorkspaceId) {
        const workspace = data.find((w) => w.id === storedWorkspaceId);
        if (workspace) {
          setCurrentWorkspaceState(workspace);
          setCurrentWorkspaceId(workspace.id);
        } else {
          // Stored workspace doesn't exist, clear it
          setCurrentWorkspaceId(null);
          if (data.length > 0) {
            // Set first workspace as current
            setCurrentWorkspaceState(data[0]);
            setCurrentWorkspaceId(data[0].id);
          }
        }
      } else if (data.length > 0) {
        // No stored workspace, use first one
        setCurrentWorkspaceState(data[0]);
        setCurrentWorkspaceId(data[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load workspaces");
      console.error("Failed to load workspaces:", err);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadWorkspaces();
  }, [loadWorkspaces]);

  const setCurrentWorkspace = useCallback((workspace: Workspace | null) => {
    setCurrentWorkspaceState(workspace);
    if (workspace) {
      setCurrentWorkspaceId(workspace.id);
    } else {
      setCurrentWorkspaceId(null);
    }
  }, []);

  const refreshWorkspaces = useCallback(async () => {
    await loadWorkspaces();
  }, [loadWorkspaces]);

  return (
    <WorkspaceContext.Provider
      value={{
        workspaces,
        currentWorkspace,
        isLoading,
        error,
        setCurrentWorkspace,
        refreshWorkspaces,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspaceContext() {
  const context = useContext(WorkspaceContext);
  if (context === undefined) {
    throw new Error("useWorkspaceContext must be used within a WorkspaceProvider");
  }
  return context;
}

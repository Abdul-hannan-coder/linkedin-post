"use client";

import { useState, useEffect, useRef } from "react";
import { Linkedin, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuthContext } from "@/lib/hooks/auth/AuthContext";
import { useWorkspaceContext } from "@/lib/hooks/workspace/WorkspaceContext";
import { API_ENDPOINTS, buildApiUrl } from "@/lib/config";
import { getAccessToken, WORKSPACE_ID_KEY } from "@/lib/apiClient";

interface LinkedInConnectModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function LinkedInConnectModal({ open, onClose, onSuccess }: LinkedInConnectModalProps) {
  const { checkLinkedInToken } = useAuthContext();
  const { currentWorkspace } = useWorkspaceContext();
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const popupRef = useRef<Window | null>(null);
  const pollIntervalRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!open) {
      setError(null);
    }
  }, [open]);

  useEffect(() => {
    return () => {
      if (pollIntervalRef.current) {
        clearTimeout(pollIntervalRef.current);
        pollIntervalRef.current = null;
      }
      if (pollTimeoutRef.current) {
        clearTimeout(pollTimeoutRef.current);
        pollTimeoutRef.current = null;
      }
    };
  }, []);

  const handleConnect = async () => {
    setIsConnecting(true);
    setError(null);

    try {
      const token = getAccessToken();
      if (!token) {
        setError("Session expired. Please log in again.");
        setIsConnecting(false);
        return;
      }

      // Ensure workspace is available
      const workspaceId = currentWorkspace?.id || (typeof window !== "undefined" ? localStorage.getItem(WORKSPACE_ID_KEY) : null);
      if (!workspaceId) {
        setError("Please select a workspace first.");
        setIsConnecting(false);
        return;
      }

      const headers: HeadersInit = {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "X-Workspace-Id": workspaceId,
      };

      const response = await fetch(buildApiUrl(API_ENDPOINTS.LINKEDIN.AUTH.CREATE_TOKEN), {
        method: "POST",
        headers,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          (errorData as { detail?: string; message?: string }).detail ||
            (errorData as { message?: string }).message ||
            "Failed to initiate LinkedIn connection"
        );
      }

      const data = await response.json();
      const authUrl = data.auth_url ?? (data.data && data.data.auth_url);
      if (!authUrl) {
        throw new Error("No auth URL received from server");
      }

      const popup = window.open(
        authUrl,
        "linkedin-oauth",
        "width=600,height=700,scrollbars=yes,resizable=yes,left=" +
          (window.screen.width / 2 - 300) +
          ",top=" +
          (window.screen.height / 2 - 350)
      );

      if (!popup || popup.closed || typeof popup.closed === "undefined") {
        setError("Popup blocked. Please allow popups for this site and try again.");
        setIsConnecting(false);
        return;
      }

      popupRef.current = popup;
      popup.focus();

      const cleanupPolling = () => {
        if (pollIntervalRef.current) {
          clearTimeout(pollIntervalRef.current);
          pollIntervalRef.current = null;
        }
        if (pollTimeoutRef.current) {
          clearTimeout(pollTimeoutRef.current);
          pollTimeoutRef.current = null;
        }
        setIsConnecting(false);
      };

      const pollAttemptRef = { current: 0 };
      const maxPollInterval = 30000;
      const baseInterval = 2000;

      const poll = async () => {
        try {
          if (popupRef.current?.closed) {
            cleanupPolling();
            return;
          }

          const hasToken = await checkLinkedInToken(true);
          if (hasToken) {
            if (popupRef.current && !popupRef.current.closed) {
              popupRef.current.close();
            }
            cleanupPolling();
            onSuccess?.();
            onClose();
          } else {
            pollAttemptRef.current++;
            const nextInterval = Math.min(
              baseInterval * Math.pow(2, pollAttemptRef.current - 1),
              maxPollInterval
            );
            pollIntervalRef.current = setTimeout(poll, nextInterval);
          }
        } catch {
          pollAttemptRef.current++;
          const nextInterval = Math.min(
            baseInterval * Math.pow(2, pollAttemptRef.current - 1),
            maxPollInterval
          );
          pollIntervalRef.current = setTimeout(poll, nextInterval);
        }
      };

      pollIntervalRef.current = setTimeout(poll, baseInterval);

      pollTimeoutRef.current = setTimeout(() => {
        cleanupPolling();
        if (popupRef.current && !popupRef.current.closed) {
          popupRef.current.close();
        }
        setError("Connection timeout. Please try again.");
      }, 10 * 60 * 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to connect LinkedIn");
      setIsConnecting(false);
    }
  };

  if (!open) return null;

  return (
    <>
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[200]"
        onClick={onClose}
        aria-hidden
      />
      <div
        className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[201] w-full max-w-md mx-4 bg-white rounded-2xl shadow-xl border border-slate-100 p-6"
        role="dialog"
        aria-modal="true"
        aria-labelledby="linkedin-connect-modal-title"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center space-y-4 pt-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary/10">
            <Linkedin className="w-7 h-7 text-primary" />
          </div>
          <h2 id="linkedin-connect-modal-title" className="text-xl font-black text-slate-900">
            Connect LinkedIn
          </h2>
          <p className="text-sm text-slate-600">
            Connect your LinkedIn account to create and schedule posts for your profile and company pages.
          </p>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm font-medium text-center">
              {error}
            </div>
          )}

          <div className="flex flex-col gap-3 pt-2">
            <Button
              type="button"
              onClick={handleConnect}
              disabled={isConnecting}
              className="w-full h-12 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold flex items-center justify-center gap-2"
            >
              {isConnecting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Connecting...
                </>
              ) : (
                <>
                  <Linkedin className="w-5 h-5" />
                  Connect LinkedIn
                </>
              )}
            </Button>
            <button
              type="button"
              onClick={onClose}
              className="text-sm font-medium text-slate-500 hover:text-slate-700"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

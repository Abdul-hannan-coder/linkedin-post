"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Linkedin, ArrowRight, CheckCircle, Loader2, ArrowLeft } from "lucide-react";
import { useAuthContext } from "@/lib/hooks/auth/AuthContext";
import { useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { API_ENDPOINTS, buildApiUrl } from "@/lib/config";
import { getAccessToken, WORKSPACE_ID_KEY } from "@/lib/apiClient";
import { clearSessionData } from "@/lib/auth-helpers";
import { useWorkspaceContext } from "@/lib/hooks/workspace/WorkspaceContext";

export default function LinkedInConnectPage() {
  const router = useRouter();
  const {
    user,
    isHydrated,
    hasLinkedInToken,
    isLoading,
    logout,
    checkLinkedInToken,
  } = useAuthContext();
  const { currentWorkspace, isLoading: workspaceLoading } = useWorkspaceContext();
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const popupRef = useRef<Window | null>(null);
  const pollIntervalRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!isHydrated) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (hasLinkedInToken) {
      // Already connected — go straight to dashboard
      router.replace("/dashboard");
      return;
    }
  }, [isHydrated, user, hasLinkedInToken, router]);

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
        router.push("/login");
        return;
      }

      // Ensure workspace is available
      const workspaceId = currentWorkspace?.id || (typeof window !== "undefined" ? localStorage.getItem(WORKSPACE_ID_KEY) : null);
      if (!workspaceId) {
        setError("Please select a workspace first. Redirecting to workspaces...");
        setTimeout(() => router.push("/workspaces"), 2000);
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
            // Always go to dashboard after connecting LinkedIn
            router.push("/dashboard");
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

  if (!isHydrated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-slate-200 border-t-primary rounded-full animate-spin mx-auto" />
          <p className="text-slate-500 font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white flex items-center justify-center relative overflow-hidden px-6">
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl -z-10" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl -z-10" />

      <div className="max-w-2xl w-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center space-y-8"
        >
          {/* Back to workspace selection */}
          <div className="flex justify-start mb-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => router.push("/select-workspace")}
              className="inline-flex items-center gap-2 text-slate-500 hover:text-primary px-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="text-sm font-medium">Back to workspaces</span>
            </Button>
          </div>

          <div className="space-y-4">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mx-auto">
              <Linkedin className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-slate-900">
              Connect Your LinkedIn Account
            </h1>
            <p className="text-lg text-slate-600 max-w-lg mx-auto">
              To get started with Postsiva, we need to connect your LinkedIn account to create and schedule posts for your personal profile and company pages.
            </p>
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-4 py-8"
          >
            {[
              {
                title: "Create & Publish",
                description: "Create posts with AI and publish or schedule with one click",
              },
              {
                title: "AI Content",
                description: "Idea-to-post, enhance, content-to-image, and edit-image",
              },
              {
                title: "Analytics",
                description: "Track published posts, AI usage, and growth metrics",
              },
            ].map((benefit, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + i * 0.1, duration: 0.5 }}
                className="p-6 rounded-2xl border border-slate-100 bg-white hover:border-primary/20 hover:bg-primary/5 transition-all"
              >
                <CheckCircle className="w-5 h-5 text-primary mx-auto mb-3" />
                <h3 className="font-bold text-slate-900 mb-2">{benefit.title}</h3>
                <p className="text-sm text-slate-600">{benefit.description}</p>
              </motion.div>
            ))}
          </motion.div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm font-medium text-center"
            >
              {error}
            </motion.div>
          )}

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="flex flex-col sm:flex-row gap-4 justify-center pt-4"
          >
            <Button
              type="button"
              onClick={handleConnect}
              disabled={isConnecting || isLoading}
              className="h-12 px-8 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold text-base shadow-lg shadow-primary/20 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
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
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="pt-8 border-t border-slate-100 text-center space-y-2"
          >
            <p className="text-sm text-slate-600">
              Logged in as:{" "}
              <span className="font-bold text-slate-900">{user?.email}</span>
            </p>
            <button
              type="button"
              onClick={() => {
                clearSessionData();
                logout();
              }}
              className="text-xs font-bold text-primary hover:underline cursor-pointer transition-colors hover:text-primary/80"
            >
              Use a different account
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="pt-4 text-center space-y-2 bg-slate-50 p-4 rounded-xl"
          >
            <p className="text-xs text-slate-500 font-medium">
              🔒 Your LinkedIn data is secure. We only use official LinkedIn APIs and access what&apos;s needed to manage your posts.
            </p>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}

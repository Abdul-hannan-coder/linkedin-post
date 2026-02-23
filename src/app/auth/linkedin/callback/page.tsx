"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useAuthContext } from "@/lib/hooks/auth/AuthContext";
import { useWorkspaceContext } from "@/lib/hooks/workspace/WorkspaceContext";
import { Loader2 } from "lucide-react";

function LinkedInCallbackContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { checkLinkedInToken } = useAuthContext();
  const { currentWorkspace } = useWorkspaceContext();
  const [status, setStatus] = useState<"processing" | "success" | "error">("processing");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const processCallback = async () => {
      const code = searchParams.get("code");
      const errorParam = searchParams.get("error");

      if (errorParam) {
        setStatus("error");
        setError(decodeURIComponent(errorParam));
        setTimeout(() => router.push("/linkedin-connect"), 3000);
        return;
      }

      if (!code) {
        setStatus("error");
        setError("No authorization code received");
        setTimeout(() => router.push("/linkedin-connect"), 3000);
        return;
      }

      try {
        // The backend should handle the OAuth callback
        // Frontend just waits and checks token status
        await new Promise((resolve) => setTimeout(resolve, 2000));
        
        const hasToken = await checkLinkedInToken(true);
        if (hasToken) {
          setStatus("success");
          // Redirect to workspace selection if no workspace, otherwise dashboard
          const redirectPath = currentWorkspace ? "/dashboard" : "/select-workspace";
          setTimeout(() => router.push(redirectPath), 1500);
        } else {
          setStatus("error");
          setError("Failed to verify LinkedIn connection");
          setTimeout(() => router.push("/linkedin-connect"), 3000);
        }
      } catch (err) {
        setStatus("error");
        setError(err instanceof Error ? err.message : "Connection failed");
        setTimeout(() => router.push("/linkedin-connect"), 3000);
      }
    };

    processCallback();
  }, [searchParams, router, checkLinkedInToken, currentWorkspace]);

  return (
    <div className="min-h-screen bg-[#F4F9FF] flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-3xl border border-slate-100 shadow-2xl p-8 md:p-10 text-center">
        {status === "processing" && (
          <>
            <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
            <h2 className="text-2xl font-black text-slate-900 mb-2">Connecting LinkedIn...</h2>
            <p className="text-slate-600">Please wait while we connect your account</p>
          </>
        )}
        {status === "success" && (
          <>
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-black text-slate-900 mb-2">Connected!</h2>
            <p className="text-slate-600">Redirecting to dashboard...</p>
          </>
        )}
        {status === "error" && (
          <>
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h2 className="text-2xl font-black text-slate-900 mb-2">Connection Failed</h2>
            <p className="text-red-600 mb-4">{error || "An error occurred"}</p>
            <p className="text-slate-600 text-sm">Redirecting back...</p>
          </>
        )}
      </div>
    </div>
  );
}

export default function LinkedInCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F4F9FF] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-3xl border border-slate-100 shadow-2xl p-8 md:p-10 text-center">
            <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
            <h2 className="text-2xl font-black text-slate-900 mb-2">Connecting LinkedIn...</h2>
            <p className="text-slate-600">Please wait...</p>
          </div>
        </div>
      }
    >
      <LinkedInCallbackContent />
    </Suspense>
  );
}

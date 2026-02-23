"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { handleGoogleCallbackFromSearch } from "@/lib/hooks/googleoauth/api";

export default function GoogleCallbackPage() {
  const router = useRouter();
  const hasProcessed = useRef(false);

  useEffect(() => {
    if (hasProcessed.current) return;
    hasProcessed.current = true;

    const processCallback = async () => {
      try {
        const search = window.location.search;
        const params = new URLSearchParams(search);

        const error = params.get("error");
        const errorDescription = params.get("error_description");

        if (error) {
          const errorMsg = errorDescription || error;
          router.replace(`/login?error=${encodeURIComponent(errorMsg)}`);
          return;
        }

        const token = params.get("token");
        const success = params.get("success");

        if (!token || success !== "true") {
          router.replace("/login?error=Authentication%20failed%20-%20missing%20token");
          return;
        }

        const result = await handleGoogleCallbackFromSearch(search);

        if (result) {
          // Workspace-first flow: after Google auth, always go to workspace selection.
          // LinkedIn connection happens later inside the app if needed.
          router.replace("/select-workspace");
        } else {
          router.replace("/login?error=Invalid%20authentication%20parameters");
        }
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : "Authentication failed";
        router.replace(`/login?error=${encodeURIComponent(errorMsg)}`);
      }
    };

    processCallback();
  }, [router]);

  return (
    <div className="min-h-screen bg-[#F4F9FF] flex items-center justify-center">
      <div className="text-center space-y-4">
        <div className="w-12 h-12 border-4 border-slate-200 border-t-primary rounded-full animate-spin mx-auto" />
        <p className="text-slate-500 font-medium">Completing authentication...</p>
      </div>
    </div>
  );
}

"use client";

import { DashboardSidebar } from "@/components/dashboard/sidebar";
import LinkedInHeaderSelector from "@/components/dashboard/LinkedInHeaderSelector";
import LinkedInHeaderProfile from "@/components/dashboard/LinkedInHeaderProfile";
import WorkspaceSelector from "@/components/dashboard/WorkspaceSelector";
import { LinkedInProvider } from "@/lib/hooks/linkedin/context/LinkedInContext";
import { WorkspaceProvider, useWorkspaceContext } from "@/lib/hooks/workspace/WorkspaceContext";
import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthContext } from "@/lib/hooks/auth/AuthContext";
import { cn } from "@/lib/utils";

function AppLayoutContent({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, isHydrated, isLoading, hasLinkedInToken, linkedInTokenChecked } = useAuthContext();
  const { currentWorkspace, isLoading: workspaceLoading } = useWorkspaceContext();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  useEffect(() => {
    if (isHydrated && !user && !isLoading) {
      router.push("/login");
      return;
    }
    // If user is logged in but no workspace selected, redirect to workspace selection
    if (isHydrated && user && !isLoading && !workspaceLoading && !currentWorkspace) {
      router.push("/select-workspace");
      return;
    }
    // If user has a workspace but no LinkedIn token, redirect to connect page.
    // linkedInTokenChecked ensures we only redirect after an explicit workspace-aware
    // checkLinkedInToken() call (set in select-workspace), not during initial hydration.
    if (isHydrated && user && !isLoading && !workspaceLoading && currentWorkspace && linkedInTokenChecked && hasLinkedInToken === false) {
      router.push("/linkedin-connect");
    }
  }, [isHydrated, user, isLoading, workspaceLoading, currentWorkspace, hasLinkedInToken, linkedInTokenChecked, router]);

  if (!isHydrated || isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#F4F9FF]">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-slate-200 border-t-primary rounded-full animate-spin mx-auto" />
          <p className="text-slate-500 font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <LinkedInProvider>
      <div className="flex flex-col md:flex-row h-screen bg-[#F4F9FF] overflow-hidden">
        {/* Mobile header */}
        <header className="md:hidden h-16 bg-white border-b border-slate-100 flex items-center justify-between px-6 shrink-0 z-[60]">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-primary/30">
              in
            </div>
            <span className="text-lg font-black text-slate-900 tracking-tight">
              Post<span className="text-primary">siva</span>
            </span>
          </Link>
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-600 hover:text-primary transition-colors"
          >
            {isSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </header>

        <div
          className={cn(
            "shrink-0 overflow-visible transition-[width] duration-300 ease-in-out",
            isSidebarOpen
              ? "w-0 md:w-72 xl:w-80 2xl:w-96 md:min-w-72 xl:min-w-80 2xl:min-w-96"
              : "w-0 min-w-0 md:w-20 md:min-w-20"
          )}
          aria-label="Sidebar"
        >
          <DashboardSidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
        </div>

        <div className="flex-1 flex flex-col overflow-hidden min-w-0 relative">
          {/* Header bar with Workspace selector, LinkedIn context selector and profile */}
          <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-6 shrink-0 shadow-sm gap-4">
            <div className="flex items-center gap-4 flex-1 min-w-0">
              <WorkspaceSelector />
              <LinkedInHeaderSelector />
            </div>
            <LinkedInHeaderProfile />
          </header>
          <main className="flex-1 overflow-y-auto relative">
            {children}
          </main>
        </div>
      </div>
    </LinkedInProvider>
  );
}

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <WorkspaceProvider>
      <AppLayoutContent>{children}</AppLayoutContent>
    </WorkspaceProvider>
  );
}

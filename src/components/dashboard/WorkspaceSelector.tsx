"use client";

import { useState } from "react";
import { useWorkspaceContext } from "@/lib/hooks/workspace/WorkspaceContext";
import { useAuthContext } from "@/lib/hooks/auth/AuthContext";
import { Building2, ChevronDown, Check, Plus, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import type { Workspace } from "@/lib/hooks/workspace/types";

export default function WorkspaceSelector() {
  const { workspaces, currentWorkspace, setCurrentWorkspace, isLoading } =
    useWorkspaceContext();
  const { checkLinkedInToken } = useAuthContext();
  const [isOpen, setIsOpen] = useState(false);
  const [isSwitching, setIsSwitching] = useState(false);
  const router = useRouter();

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-50">
        <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
        <span className="text-sm text-slate-500">Loading...</span>
      </div>
    );
  }

  if (!currentWorkspace) {
    return (
      <Button
        onClick={() => router.push("/workspaces")}
        variant="outline"
        className="gap-2 rounded-xl"
      >
        <Plus className="w-4 h-4" />
        <span className="text-sm">Create Workspace</span>
      </Button>
    );
  }

  const handleSwitchWorkspace = async (workspace: Workspace) => {
    if (workspace.id === currentWorkspace.id) {
      setIsOpen(false);
      return;
    }
    setIsOpen(false);
    setIsSwitching(true);
    try {
      setCurrentWorkspace(workspace);
      // Force refresh: new workspace may have a different LinkedIn token
      const hasToken = await checkLinkedInToken(true);
      if (!hasToken) {
        router.push("/linkedin-connect");
      }
    } finally {
      setIsSwitching(false);
    }
  };

  if (isSwitching) {
    return (
      <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-50">
        <Loader2 className="w-4 h-4 animate-spin text-primary" />
        <span className="text-sm text-slate-500">Switching workspace...</span>
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 hover:border-slate-300 transition-colors min-w-[200px]"
      >
        <Building2 className="w-4 h-4 text-primary shrink-0" />
        <span className="text-sm font-medium text-slate-900 truncate flex-1 text-left">
          {currentWorkspace.name}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""
            }`}
        />
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute top-full left-0 mt-2 w-80 bg-white border border-slate-200 rounded-xl shadow-lg z-20 overflow-hidden">
            <div className="p-2">
              <div className="px-3 py-2 text-xs font-bold text-slate-500 uppercase tracking-wider">
                Workspaces
              </div>
              <div className="max-h-64 overflow-y-auto">
                {workspaces.map((workspace) => {
                  const isActive = workspace.id === currentWorkspace.id;
                  return (
                    <button
                      key={workspace.id}
                      onClick={() => handleSwitchWorkspace(workspace)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors ${isActive
                        ? "bg-primary/10 text-primary"
                        : "hover:bg-slate-50 text-slate-900"
                        }`}
                    >
                      <Building2 className="w-4 h-4 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm truncate">{workspace.name}</div>
                        <div className="text-xs text-slate-500 truncate">{workspace.slug}</div>
                      </div>
                      {isActive && <Check className="w-4 h-4 text-primary shrink-0" />}
                    </button>
                  );
                })}
              </div>
              <div className="border-t border-slate-100 mt-2 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start gap-2 rounded-lg"
                  onClick={() => {
                    setIsOpen(false);
                    router.push("/workspaces");
                  }}
                >
                  <Plus className="w-4 h-4" />
                  Create Workspace
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start gap-2 rounded-lg mt-1"
                  onClick={() => {
                    setIsOpen(false);
                    router.push("/workspaces");
                  }}
                >
                  Manage Workspaces
                </Button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthContext } from "@/lib/hooks/auth/AuthContext";
import { useWorkspaceContext } from "@/lib/hooks/workspace/WorkspaceContext";
import { createWorkspace } from "@/lib/hooks/workspace/api";
import type { Workspace } from "@/lib/hooks/workspace/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Building2,
  Plus,
  Check,
  Loader2,
  ArrowRight,
  LogOut,
} from "lucide-react";
import Link from "next/link";

export default function SelectWorkspacePage() {
  const router = useRouter();
  const { user, isHydrated, checkLinkedInToken, logout } = useAuthContext();
  const {
    workspaces,
    currentWorkspace,
    isLoading,
    error,
    setCurrentWorkspace,
    refreshWorkspaces,
  } = useWorkspaceContext();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState({ name: "", slug: "" });
  const [formError, setFormError] = useState<string | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [selectingWorkspace, setSelectingWorkspace] = useState<string | null>(null);

  useEffect(() => {
    if (!isHydrated) return;
    if (!user) {
      router.replace("/login");
      return;
    }
  }, [isHydrated, user, router]);

  const handleSelectWorkspace = async (workspace: Workspace) => {
    setSelectingWorkspace(workspace.id);
    try {
      setCurrentWorkspace(workspace);
      // Small delay to ensure workspace is set
      await new Promise((resolve) => setTimeout(resolve, 100));
      // After workspace selection, follow original flow: check LinkedIn token
      const hasToken = await checkLinkedInToken();
      router.push(hasToken ? "/dashboard" : "/linkedin-connect");
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to select workspace");
      setSelectingWorkspace(null);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormLoading(true);
    try {
      const workspace = await createWorkspace({
        name: formData.name.trim(),
        slug: formData.slug.trim() || null,
      });
      await refreshWorkspaces();
      setCurrentWorkspace(workspace);
      setShowCreateModal(false);
      setFormData({ name: "", slug: "" });
      // Small delay to ensure workspace is set
      await new Promise((resolve) => setTimeout(resolve, 100));
      const hasToken = await checkLinkedInToken();
      router.push(hasToken ? "/dashboard" : "/linkedin-connect");
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to create workspace");
    } finally {
      setFormLoading(false);
    }
  };

  if (!isHydrated || isLoading) {
    return (
      <div className="min-h-screen bg-[#F4F9FF] flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto" />
          <p className="text-slate-500 font-medium">Loading workspaces...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#F4F9FF] flex items-center justify-center p-6">
      <div className="max-w-4xl w-full relative">

        {/* Logout button — top right */}
        <button
          onClick={() => logout()}
          className="absolute -top-2 right-0 flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-red-500 transition-colors py-2 px-3 rounded-xl hover:bg-red-50"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>

        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
            <Building2 className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-4xl font-black text-slate-900 mb-2">Select Workspace</h1>
          <p className="text-slate-600 text-lg">
            Choose a workspace to continue, or create a new one
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-800 text-sm text-center">
            {error}
          </div>
        )}

        {workspaces.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center shadow-sm">
            <Building2 className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-slate-900 mb-2">No workspaces yet</h3>
            <p className="text-slate-600 mb-6">Create your first workspace to get started</p>
            <Button onClick={() => setShowCreateModal(true)} className="gap-2 rounded-xl">
              <Plus className="w-5 h-5" />
              Create Workspace
            </Button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-6">
            {workspaces.map((workspace) => {
              const isSelected = currentWorkspace?.id === workspace.id;
              const isSelecting = selectingWorkspace === workspace.id;
              return (
                <button
                  key={workspace.id}
                  onClick={() => handleSelectWorkspace(workspace)}
                  disabled={isSelecting}
                  className={`bg-white rounded-2xl border-2 p-6 shadow-sm transition-all text-left hover:border-primary/50 hover:shadow-md ${isSelected
                    ? "border-primary bg-primary/5"
                    : "border-slate-100"
                    } ${isSelecting ? "opacity-50 cursor-wait" : "cursor-pointer"}`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <Building2 className="w-5 h-5 text-primary shrink-0" />
                        <h3 className="text-lg font-bold text-slate-900 truncate">
                          {workspace.name}
                        </h3>
                      </div>
                      <p className="text-sm text-slate-500 font-mono truncate">{workspace.slug}</p>
                    </div>
                    {isSelected && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary shrink-0">
                        <Check className="w-3 h-3" />
                        Active
                      </span>
                    )}
                  </div>
                  {isSelecting && (
                    <div className="flex items-center gap-2 text-sm text-primary">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Entering...</span>
                    </div>
                  )}
                  {!isSelecting && (
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <ArrowRight className="w-4 h-4" />
                      <span>Click to enter</span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button
            onClick={() => setShowCreateModal(true)}
            variant="outline"
            className="gap-2 rounded-xl"
          >
            <Plus className="w-5 h-5" />
            Create New Workspace
          </Button>
          {workspaces.length > 0 && (
            <Link href="/workspaces">
              <Button variant="ghost" className="gap-2 rounded-xl">
                Manage Workspaces
              </Button>
            </Link>
          )}
        </div>

        {/* Create Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 w-full max-w-md shadow-xl">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">Create Workspace</h2>
              <form onSubmit={handleCreate} className="space-y-4">
                <div>
                  <label className="text-sm font-bold text-slate-700 block mb-1.5">
                    Workspace Name *
                  </label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="My Workspace"
                    required
                    className="rounded-xl border-slate-200"
                    disabled={formLoading}
                    autoFocus
                  />
                </div>
                <div>
                  <label className="text-sm font-bold text-slate-700 block mb-1.5">
                    Slug (optional)
                  </label>
                  <Input
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    placeholder="my-workspace"
                    className="rounded-xl border-slate-200"
                    disabled={formLoading}
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    Leave empty to auto-generate from name
                  </p>
                </div>
                {formError && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-red-800 text-sm">
                    {formError}
                  </div>
                )}
                <div className="flex gap-3 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1 rounded-xl"
                    onClick={() => {
                      setShowCreateModal(false);
                      setFormData({ name: "", slug: "" });
                      setFormError(null);
                    }}
                    disabled={formLoading}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" className="flex-1 rounded-xl" disabled={formLoading}>
                    {formLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        Creating...
                      </>
                    ) : (
                      "Create"
                    )}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

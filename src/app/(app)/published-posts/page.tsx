"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useLinkedInContext } from "@/lib/hooks/linkedin/context/LinkedInContext";
import {
  fetchPersonalPosts,
  fetchOrganizationPosts,
} from "@/lib/hooks/linkedin/posts/api";
import {
  enableCommentWatch,
  disableCommentWatch,
  listCommentWatch,
} from "@/lib/hooks/linkedin/comment-watch/api";
import type { LinkedInPersonalPost } from "@/lib/hooks/linkedin/posts/types";
import type { LinkedInOrganizationPost } from "@/lib/hooks/linkedin/posts/types";
import { RefreshCw, AlertCircle, Loader2, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PostCard } from "@/components/posts/PostCard";

export default function PublishedPostsPage() {
  const { mode, selectedOrganizationId, isLoading } = useLinkedInContext();
  const [personalPosts, setPersonalPosts] = useState<LinkedInPersonalPost[]>([]);
  const [orgPosts, setOrgPosts] = useState<LinkedInOrganizationPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [watchPostIds, setWatchPostIds] = useState<Set<string>>(new Set());
  const [commentWatchLoadingId, setCommentWatchLoadingId] = useState<string | null>(null);
  const initialFetchDone = useRef(false);

  const loadWatchList = useCallback(async () => {
    try {
      const res = await listCommentWatch({ withAuth: true });
      if (res?.success && Array.isArray(res.posts)) {
        setWatchPostIds(new Set(res.posts.map((p) => p.post_id)));
      }
    } catch {
      setWatchPostIds(new Set());
    }
  }, []);

  const handleToggleCommentWatch = useCallback(
    async (post: LinkedInPersonalPost | LinkedInOrganizationPost) => {
      const postId = "post_id" in post ? (post.post_id as string) : undefined;
      if (!postId) return;
      setCommentWatchLoadingId(postId);
      setError(null);
      try {
        const enabled = watchPostIds.has(postId);
        const res = enabled
          ? await disableCommentWatch(postId, { withAuth: true })
          : await enableCommentWatch(postId, { withAuth: true });
        if (res?.success) {
          setWatchPostIds((prev) => {
            const next = new Set(prev);
            if (enabled) next.delete(postId);
            else next.add(postId);
            return next;
          });
        } else {
          setError(res?.message ?? "Failed to update AI comment watcher.");
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to update AI comment watcher.");
      } finally {
        setCommentWatchLoadingId(null);
      }
    },
    [watchPostIds]
  );

  const loadPosts = useCallback(async (forceRefresh = false) => {
    if (forceRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      if (mode === "personal") {
        const res = await fetchPersonalPosts({ limit: 30, forceRefresh });
        if (res.success && Array.isArray(res.posts)) {
          setPersonalPosts(res.posts);
        } else {
          setPersonalPosts([]);
        }
        setOrgPosts([]);
      } else if (selectedOrganizationId) {
        const res = await fetchOrganizationPosts(selectedOrganizationId, { limit: 50, forceRefresh });
        if (res.success && Array.isArray(res.posts)) {
          setOrgPosts(res.posts);
        } else {
          setOrgPosts([]);
        }
        setPersonalPosts([]);
      } else {
        setPersonalPosts([]);
        setOrgPosts([]);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load posts");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [mode, selectedOrganizationId]);

  useEffect(() => {
    if (initialFetchDone.current) return;
    initialFetchDone.current = true;
    if (mode === "personal" || selectedOrganizationId) loadPosts(false);
    else setLoading(false);
  }, [loadPosts, mode, selectedOrganizationId]);

  useEffect(() => {
    const list = mode === "personal" ? personalPosts : orgPosts;
    if (list.length > 0) loadWatchList();
  }, [mode, personalPosts.length, orgPosts.length, loadWatchList]);

  useEffect(() => {
    if (!initialFetchDone.current) return;
    if (mode === "personal" || selectedOrganizationId) loadPosts(false);
    else {
      setPersonalPosts([]);
      setOrgPosts([]);
      setLoading(false);
    }
  }, [mode, selectedOrganizationId, loadPosts]);

  const handleRefresh = () => loadPosts(true);

  if (mode === "organization" && !selectedOrganizationId) {
    return (
      <div className="p-6 md:p-10 xl:p-12 2xl:p-16 min-h-full">
        <div className="max-w-4xl mx-auto">
          <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-6 flex items-start gap-4">
            <AlertCircle className="w-6 h-6 text-yellow-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-yellow-900 mb-1">Organization Required</h3>
              <p className="text-yellow-800">
                Please select an organization from the dropdown in the header to view published posts.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const posts = mode === "personal" ? personalPosts : orgPosts;
  const isPersonal = mode === "personal";

  return (
    <div className="p-6 md:p-10 xl:p-12 2xl:p-16 min-h-full">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <h1 className="text-3xl font-black text-slate-900">Published Posts</h1>
          <Button
            variant="outline"
            className="gap-2"
            onClick={handleRefresh}
            disabled={refreshing || loading || isLoading}
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>

        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-800">{error}</div>
        )}

        {(loading || isLoading) && posts.length === 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-80 rounded-2xl" />
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-100 p-8 shadow-sm text-center">
            <FileText className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-600 font-medium">No published posts yet</p>
            <p className="text-slate-500 text-sm mt-1">
              {isPersonal
                ? "Refresh to fetch your personal profile posts from LinkedIn."
                : "Refresh to fetch organization posts."}
            </p>
            <Button variant="outline" className="mt-4" onClick={handleRefresh}>
              Refresh
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {posts.map((post, i) => {
              const postId = "post_id" in post ? (post.post_id as string) : undefined;
              return (
                <PostCard
                  key={postId ?? i}
                  post={post}
                  showSeeCompletePost={mode === "personal"}
                  commentWatchEnabled={postId ? watchPostIds.has(postId) : false}
                  onToggleCommentWatch={handleToggleCommentWatch}
                  commentWatchLoading={postId === commentWatchLoadingId}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

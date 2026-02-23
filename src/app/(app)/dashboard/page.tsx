"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { useLinkedInContext } from "@/lib/hooks/linkedin/context/LinkedInContext";
import { fetchLinkedInUserProfile } from "@/lib/hooks/linkedin/profile/api";
import {
  fetchPersonalPosts,
  fetchOrganizationPosts,
} from "@/lib/hooks/linkedin/posts/api";
import {
  enableCommentWatch,
  disableCommentWatch,
  listCommentWatch,
} from "@/lib/hooks/linkedin/comment-watch/api";
import Image from "next/image";
import { User, RefreshCw, Mail, Link2, Building2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { PostCard } from "@/components/posts/PostCard";
import type { LinkedInUserProfile } from "@/lib/hooks/linkedin/profile/types";
import type { LinkedInPersonalPost, LinkedInOrganizationPost } from "@/lib/hooks/linkedin/posts/types";

export default function DashboardPage() {
  const { mode, selectedOrganization, selectedOrganizationId, organizations, isLoading, refreshOrganizations } = useLinkedInContext();
  const [refreshing, setRefreshing] = useState(false);
  const [profile, setProfile] = useState<LinkedInUserProfile | null>(null);
  const [recentPosts, setRecentPosts] = useState<(LinkedInPersonalPost | LinkedInOrganizationPost)[]>([]);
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

  const loadData = useCallback(async (forceRefresh = false) => {
    if (forceRefresh) setRefreshing(true);
    setError(null);
    try {
      await refreshOrganizations();
      if (mode === "personal") {
        const [profileRes, postsRes] = await Promise.all([
          fetchLinkedInUserProfile({ forceRefresh }),
          fetchPersonalPosts({ limit: 5, forceRefresh }),
        ]);
        if (profileRes.success && profileRes.profile) {
          setProfile(profileRes.profile);
        } else {
          setProfile(null);
        }
        if (postsRes.success && Array.isArray(postsRes.posts)) {
          setRecentPosts(postsRes.posts.slice(0, 5));
        } else {
          setRecentPosts([]);
        }
      } else if (selectedOrganizationId) {
        const [profileRes, postsRes] = await Promise.all([
          fetchLinkedInUserProfile({ forceRefresh }),
          fetchOrganizationPosts(selectedOrganizationId, { limit: 5, forceRefresh }),
        ]);
        if (profileRes.success && profileRes.profile) {
          setProfile(profileRes.profile);
        } else {
          setProfile(null);
        }
        if (postsRes.success && Array.isArray(postsRes.posts)) {
          setRecentPosts(postsRes.posts.slice(0, 5));
        } else {
          setRecentPosts([]);
        }
      } else {
        setProfile(null);
        setRecentPosts([]);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load dashboard");
    } finally {
      setRefreshing(false);
    }
  }, [mode, selectedOrganizationId, refreshOrganizations]);

  useEffect(() => {
    if (initialFetchDone.current) return;
    initialFetchDone.current = true;
    loadData(false);
  }, [loadData]);

  useEffect(() => {
    if (!initialFetchDone.current) return;
    loadData(false);
  }, [mode, selectedOrganizationId, loadData]);

  useEffect(() => {
    if (recentPosts.length > 0) loadWatchList();
  }, [recentPosts.length, loadWatchList]);

  const handleRefresh = () => loadData(true);

  return (
    <div className="p-6 md:p-10 xl:p-12 2xl:p-16 min-h-full">
      <div className="max-w-4xl xl:max-w-5xl 2xl:max-w-6xl mx-auto space-y-6 xl:space-y-8 2xl:space-y-10">
        <div className="flex items-center justify-between gap-4 xl:gap-6 flex-wrap">
          <div>
            <h1 className="text-3xl xl:text-4xl 2xl:text-5xl font-black text-slate-900 mb-2">
              Dashboard
            </h1>
            <p className="text-slate-600 font-medium">
              {mode === "personal"
                ? "Personal Profile Overview"
                : selectedOrganization
                  ? `Organization: ${selectedOrganization.page_name}`
                  : "Select an organization from the header"}
            </p>
          </div>
          <Button
            onClick={handleRefresh}
            disabled={refreshing || isLoading}
            variant="outline"
            className="gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>

        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-800">
            {error}
          </div>
        )}

        {/* Profile section */}
        {mode === "organization" && selectedOrganization && (
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
            <div className="flex items-center gap-4 mb-6">
              <Building2 className="w-12 h-12 text-primary" />
              <div>
                <p className="text-sm text-slate-500">Organization</p>
                <h2 className="text-xl font-bold text-slate-900">{selectedOrganization.page_name}</h2>
                {selectedOrganization.page_vanity_name && (
                  <p className="text-slate-600 text-sm">@{selectedOrganization.page_vanity_name}</p>
                )}
              </div>
            </div>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              {selectedOrganization.followers_count != null && (
                <div>
                  <dt className="text-slate-500 font-medium">Followers</dt>
                  <dd className="font-semibold text-slate-900">{selectedOrganization.followers_count.toLocaleString()}</dd>
                </div>
              )}
              {selectedOrganization.website && (
                <div>
                  <dt className="text-slate-500 font-medium">Website</dt>
                  <dd>
                    <a
                      href={selectedOrganization.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      {selectedOrganization.website}
                    </a>
                  </dd>
                </div>
              )}
            </dl>
          </div>
        )}

        {mode === "personal" && (
          isLoading && !profile ? (
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
              <div className="flex gap-4">
                <Skeleton className="w-24 h-24 rounded-full shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-7 w-48" />
                  <Skeleton className="h-4 w-64" />
                  <Skeleton className="h-4 w-56" />
                </div>
              </div>
            </div>
          ) : profile ? (
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
              <div className="flex flex-col sm:flex-row gap-6">
                <div className="shrink-0">
                  {profile.picture ? (
                    <Image
                      src={profile.picture}
                      alt="Profile"
                      width={96}
                      height={96}
                      className="w-24 h-24 rounded-full object-cover border-2 border-slate-100"
                      unoptimized
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="w-12 h-12 text-primary" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0 space-y-4">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">{profile.name ?? "—"}</h2>
                    {(profile.given_name || profile.family_name) && (
                      <p className="text-slate-600">
                        {[profile.given_name, profile.family_name].filter(Boolean).join(" ")}
                      </p>
                    )}
                  </div>
                  {profile.email && (
                    <div className="flex items-center gap-2 text-slate-700">
                      <Mail className="w-4 h-4 text-slate-500" />
                      <a href={`mailto:${profile.email}`} className="hover:underline">
                        {profile.email}
                      </a>
                    </div>
                  )}
                  {(profile.profile_url || profile.vanity_name) && (
                    <div className="flex items-center gap-2 text-slate-700">
                      <Link2 className="w-4 h-4 text-slate-500" />
                      <a
                        href={profile.profile_url ?? `https://www.linkedin.com/in/${profile.vanity_name ?? ""}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline"
                      >
                        {profile.profile_url ?? `linkedin.com/in/${profile.vanity_name}`}
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
              <p className="text-slate-600">No LinkedIn profile data. Connect your account or refresh.</p>
            </div>
          )
        )}

        {/* Recent Posts section */}
        {(mode === "personal" || selectedOrganizationId) && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">Recent Posts</h3>
              <Link href="/published-posts">
                <Button variant="outline" size="sm">View all</Button>
              </Link>
            </div>
            {isLoading && recentPosts.length === 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Skeleton key={i} className="h-80 rounded-2xl" />
                ))}
              </div>
            ) : recentPosts.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
                <p className="text-slate-500 text-sm">No published posts yet.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {recentPosts.map((post) => {
                  const postId = "post_id" in post ? (post.post_id as string) : undefined;
                  return (
                    <PostCard
                      key={postId ?? post.post_id}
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
        )}

        {mode === "organization" && !selectedOrganization && organizations.length > 0 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-6">
            <p className="text-yellow-800 font-medium">
              Please select an organization from the dropdown in the header to view its details.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

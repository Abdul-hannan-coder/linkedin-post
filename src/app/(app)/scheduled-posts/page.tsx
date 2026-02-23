"use client";

import { useState, useEffect, useRef } from "react";
import { useLinkedInContext } from "@/lib/hooks/linkedin/context/LinkedInContext";
import { fetchLinkedInScheduledPosts } from "@/lib/hooks/linkedin/scheduled-posts/api";
import type { ScheduledPostItem } from "@/lib/hooks/linkedin/scheduled-posts/types";
import { Clock, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export default function ScheduledPostsPage() {
  const { isLoading } = useLinkedInContext();
  const [posts, setPosts] = useState<ScheduledPostItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const initialFetchDone = useRef(false);

  const loadPosts = async (forceRefresh = false) => {
    if (forceRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const res = await fetchLinkedInScheduledPosts({ limit: 50, forceRefresh: false });
      setPosts(res.scheduled_posts ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load scheduled posts");
      setPosts([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (initialFetchDone.current) return;
    initialFetchDone.current = true;
    loadPosts(false);
  }, []);

  const handleRefresh = () => loadPosts(true);

  return (
    <div className="p-6 md:p-10 xl:p-12 2xl:p-16 min-h-full">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <h1 className="text-3xl font-black text-slate-900">Scheduled Posts</h1>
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
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-32 rounded-2xl" />
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-100 p-8 shadow-sm text-center">
            <Clock className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-600 font-medium">No scheduled posts</p>
            <p className="text-slate-500 text-sm mt-1">
              Schedule a post from the Create Post page.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <Card key={post.scheduled_post_id}>
                <CardHeader className="pb-2 flex flex-row items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-slate-600 text-sm">
                    <Clock className="w-4 h-4" />
                    <span className="capitalize">{post.post_type}</span>
                    <span>·</span>
                    <span>{post.scheduled_time_formatted ?? post.scheduled_time}</span>
                  </div>
                  <span className="text-xs font-medium text-slate-500 capitalize">{post.status}</span>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-800 line-clamp-2">
                    {(post.post_data?.commentary as string) ??
                      (post.post_data?.text as string) ??
                      "No preview"}
                  </p>
                  {post.time_until_scheduled && (
                    <p className="text-slate-500 text-sm mt-2">{post.time_until_scheduled}</p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

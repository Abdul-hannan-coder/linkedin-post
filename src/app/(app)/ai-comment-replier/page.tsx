"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import {
  MessageCircle,
  Bot,
  Trash2,
  ExternalLink,
  FileText,
  RefreshCw,
  Loader2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  listCommentWatchWithPosts,
  disableCommentWatch,
  listCommentWatchRuns,
  runCommentWatch,
} from "@/lib/hooks/linkedin/comment-watch/api";
import type { WatchPostWithData, RunItem } from "@/lib/hooks/linkedin/comment-watch/types";
import { PostCard } from "@/components/posts/PostCard";
import type { LinkedInPersonalPost } from "@/lib/hooks/linkedin/posts/types";

function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString(undefined, {
      dateStyle: "short",
      timeStyle: "short",
    });
  } catch {
    return "—";
  }
}

/** Build LinkedIn post URL from URN (urn:li:share:XXX or urn:li:ugcPost:XXX) */
function getLinkedInPostUrl(postId: string): string {
  return `https://www.linkedin.com/feed/update/${encodeURIComponent(postId)}`;
}

export default function AICommentReplierPage() {
  const [watchList, setWatchList] = useState<WatchPostWithData[]>([]);
  const [runs, setRuns] = useState<RunItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [runsLoading, setRunsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [disablingId, setDisablingId] = useState<string | null>(null);
  const [runsExpanded, setRunsExpanded] = useState(true);
  const [runLoading, setRunLoading] = useState(false);
  const initialFetchDone = useRef(false);

  const loadWatchList = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await listCommentWatchWithPosts({ withAuth: true });
      if (res?.success && Array.isArray(res.posts)) {
        setWatchList(res.posts);
      } else {
        setWatchList([]);
      }
    } catch (e) {
      setWatchList([]);
      setError(e instanceof Error ? e.message : "Failed to load watch list.");
    } finally {
      setLoading(false);
    }
  };

  const loadRuns = async () => {
    setRunsLoading(true);
    try {
      const res = await listCommentWatchRuns({ limit: 20, withAuth: true });
      if (res?.success && Array.isArray(res.runs)) {
        setRuns(res.runs);
      } else {
        setRuns([]);
      }
    } catch {
      setRuns([]);
    } finally {
      setRunsLoading(false);
    }
  };

  useEffect(() => {
    if (initialFetchDone.current) return;
    initialFetchDone.current = true;
    loadWatchList();
    loadRuns();
  }, []);

  const handleRunNow = async () => {
    setRunLoading(true);
    setError(null);
    try {
      const res = await runCommentWatch({ withAuth: true });
      if (res?.success) {
        setRunsExpanded(true);
        await loadRuns();
        await loadWatchList();
      } else {
        setError(res?.message ?? "Failed to run watcher.");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to run watcher.");
    } finally {
      setRunLoading(false);
    }
  };

  const handleDisable = async (postId: string) => {
    setDisablingId(postId);
    setError(null);
    try {
      const res = await disableCommentWatch(postId, { withAuth: true });
      if (res?.success) {
        setWatchList((prev) => prev.filter((p) => p.post_id !== postId));
      } else {
        setError(res?.message ?? "Failed to disable.");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to disable.");
    } finally {
      setDisablingId(null);
    }
  };

  if (loading && watchList.length === 0) {
    return (
      <div className="p-6 md:p-10 xl:p-12 2xl:p-16 min-h-full">
        <div className="max-w-4xl xl:max-w-5xl 2xl:max-w-6xl mx-auto space-y-6">
          <Skeleton className="h-10 w-64" rounded="lg" />
          <div className="rounded-2xl border border-slate-100 bg-white p-6 space-y-4">
            <Skeleton className="h-6 w-full" rounded="md" />
            <Skeleton className="h-24 w-full" rounded="md" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-10 xl:p-12 2xl:p-16 min-h-full">
      <div className="max-w-4xl xl:max-w-5xl 2xl:max-w-6xl mx-auto space-y-6 xl:space-y-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl xl:text-4xl 2xl:text-5xl font-black text-slate-900 flex items-center gap-3">
              <MessageCircle className="w-8 h-8 xl:w-9 xl:h-9 text-primary" />
              AI Comment Replier
            </h1>
            <p className="text-slate-500 text-sm xl:text-base mt-1">
              Enable AI comment watcher on post cards in Published Posts. Watcher runs hourly and replies to new comments. Manage watched posts and view runs here.
            </p>
          </div>
          <button
            type="button"
            onClick={handleRunNow}
            disabled={runLoading || watchList.length === 0}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white font-bold text-sm hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
          >
            {runLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4" />
            )}
            {runLoading ? "Running…" : "Run AI watch now"}
          </button>
        </div>

        {error && (
          <div className="rounded-2xl border border-red-100 bg-red-50 p-4 xl:p-6 text-red-800">
            <p className="font-bold">{error}</p>
          </div>
        )}

        {/* Posts with AI Comment Watcher enabled */}
        <div className="rounded-2xl border border-slate-100 bg-white overflow-hidden shadow-sm">
          <div className="p-4 xl:p-6 border-b border-slate-100 flex items-center justify-between gap-4 flex-wrap">
            <h2 className="text-lg xl:text-xl font-black text-slate-900 flex items-center gap-2">
              <Bot className="w-5 h-5 text-primary" />
              Posts with AI Comment Watcher enabled
            </h2>
            <button
              type="button"
              onClick={() => {
                loadWatchList();
              }}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-sm disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
          <div className="p-4 xl:p-6">
            {watchList.length === 0 ? (
              <div className="py-8 xl:py-12 text-center">
                <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <FileText className="w-7 h-7 text-primary" />
                </div>
                <p className="text-slate-700 font-bold mb-1">No posts being watched</p>
                <p className="text-slate-500 text-sm mb-4">
                  Go to Published Posts and click &quot;Enable AI watch&quot; on a post card to add it here.
                </p>
                <Link
                  href="/published-posts"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white font-bold text-sm hover:opacity-90"
                >
                  <FileText className="w-4 h-4" />
                  Published Posts
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {watchList.map((item) => {
                  const postData = item.post;
                  const hasFullPost = postData && postData.post_id;
                  const postAsPersonal: LinkedInPersonalPost | null = hasFullPost
                    ? {
                        post_id: postData.post_id,
                        post_numeric_id: postData.post_numeric_id ?? null,
                        author: postData.author ?? null,
                        activity_urn: postData.activity_urn ?? null,
                        commentary: postData.commentary ?? null,
                        post_type: postData.post_type ?? "text",
                        content: postData.content ?? null,
                        visibility: postData.visibility ?? null,
                        published_at: postData.published_at ?? null,
                        created_at: postData.created_at ?? null,
                      }
                    : null;

                  return (
                    <div key={item.post_id} className="relative">
                      {postAsPersonal ? (
                        <div className="space-y-3">
                          <PostCard post={postAsPersonal} />
                          <div className="flex flex-wrap items-center gap-2 -mt-2">
                            {item.created_at && (
                              <span className="text-slate-500 text-xs">
                                AI watch enabled {formatDate(item.created_at)}
                              </span>
                            )}
                            <a
                              href={getLinkedInPostUrl(item.post_id)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-sm"
                            >
                              <ExternalLink className="w-4 h-4" />
                              LinkedIn
                            </a>
                            <button
                              type="button"
                              onClick={() => handleDisable(item.post_id)}
                              disabled={!!disablingId}
                              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-red-200 bg-red-50 text-red-700 font-bold text-sm hover:bg-red-100 disabled:opacity-50"
                            >
                              {disablingId === item.post_id ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <Trash2 className="w-4 h-4" />
                              )}
                              Disable
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4 flex flex-wrap items-center gap-3">
                          <div className="w-16 h-16 rounded-lg bg-slate-200 flex items-center justify-center shrink-0">
                            <FileText className="w-8 h-8 text-slate-400" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-slate-900 truncate">{item.post_id}</p>
                            <p className="text-slate-500 text-xs">
                              {item.created_at && `Enabled ${formatDate(item.created_at)}`}
                              {!item.created_at && "Post not in database"}
                            </p>
                          </div>
                          <a
                            href={getLinkedInPostUrl(item.post_id)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-sm"
                          >
                            <ExternalLink className="w-4 h-4" />
                            LinkedIn
                          </a>
                          <button
                            type="button"
                            onClick={() => handleDisable(item.post_id)}
                            disabled={!!disablingId}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-red-200 bg-red-50 text-red-700 font-bold text-sm hover:bg-red-100 disabled:opacity-50"
                          >
                            {disablingId === item.post_id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                            Disable
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Recent runs */}
        <div className="rounded-2xl border border-slate-100 bg-white overflow-hidden shadow-sm">
          <button
            type="button"
            onClick={() => setRunsExpanded(!runsExpanded)}
            className="w-full p-4 xl:p-6 border-b border-slate-100 flex items-center justify-between gap-4 text-left hover:bg-slate-50/50 transition-colors"
          >
            <h2 className="text-lg xl:text-xl font-black text-slate-900 flex items-center gap-2">
              <RefreshCw className="w-5 h-5 text-primary" />
              Recent watcher runs
            </h2>
            {runsExpanded ? (
              <ChevronUp className="w-5 h-5 text-slate-500 shrink-0" />
            ) : (
              <ChevronDown className="w-5 h-5 text-slate-500 shrink-0" />
            )}
          </button>
          {runsExpanded && (
            <div className="p-4 xl:p-6">
              {runsLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
              ) : runs.length === 0 ? (
                <p className="text-slate-500 text-sm py-4">No runs yet. The watcher runs hourly for enabled posts.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200">
                        <th className="pb-3 pr-4 font-bold text-slate-700">Started</th>
                        <th className="pb-3 pr-4 font-bold text-slate-700">Status</th>
                        <th className="pb-3 pr-4 font-bold text-slate-700">Posts</th>
                        <th className="pb-3 pr-4 font-bold text-slate-700">Replies posted</th>
                        <th className="pb-3 font-bold text-slate-700">Replies failed</th>
                      </tr>
                    </thead>
                    <tbody>
                      {runs.map((run) => (
                        <tr key={run.id ?? run.started_at ?? Math.random()} className="border-b border-slate-100">
                          <td className="py-3 pr-4 text-slate-600">{formatDate(run.started_at ?? null)}</td>
                          <td className="py-3 pr-4">
                            <span
                              className={
                                run.status === "success"
                                  ? "text-green-600 font-medium"
                                  : run.status === "failed"
                                    ? "text-red-600 font-medium"
                                    : "text-slate-600"
                              }
                            >
                              {run.status}
                            </span>
                          </td>
                          <td className="py-3 pr-4 text-slate-600">
                            {run.posts_ok}/{run.total_posts} ok
                            {run.posts_failed > 0 && `, ${run.posts_failed} failed`}
                          </td>
                          <td className="py-3 pr-4 text-slate-600">{run.total_replies_posted}</td>
                          <td className="py-3 text-slate-600">{run.total_replies_failed}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

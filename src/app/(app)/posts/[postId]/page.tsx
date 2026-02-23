"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Loader2,
  ExternalLink,
  FileText,
  RefreshCw,
  MessageCircle,
  ThumbsUp,
  Eye,
  Sparkles,
  Send,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useLinkedInContext } from "@/lib/hooks/linkedin/context/LinkedInContext";
import { fetchPersonalPost } from "@/lib/hooks/linkedin/posts/api";
import type { PostStatsData } from "@/lib/hooks/linkedin/posts/api";
import type { LinkedInPersonalPost } from "@/lib/hooks/linkedin/posts/types";
import {
  fetchPostComments,
  replyToComment,
  generateAiReplies,
} from "@/lib/hooks/linkedin/comments/api";
import type { LinkedInComment } from "@/lib/hooks/linkedin/comments/types";
import { formatPostDate, getMediaFromContent } from "@/components/posts/PostCard";

function formatCommentDate(iso: string | null | undefined): string {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffDays = Math.floor(diffMs / (24 * 60 * 60 * 1000));
    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    return d.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: d.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
    });
  } catch {
    return "";
  }
}

function getLinkedInPostUrl(postId: string): string {
  return `https://www.linkedin.com/feed/update/${encodeURIComponent(postId)}`;
}

export default function PostDetailPage() {
  const params = useParams();
  const postId = typeof params.postId === "string" ? params.postId : "";
  const { mode } = useLinkedInContext();
  const [post, setPost] = useState<LinkedInPersonalPost | null>(null);
  const [stats, setStats] = useState<PostStatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [comments, setComments] = useState<LinkedInComment[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentsError, setCommentsError] = useState<string | null>(null);
  const [generatedReplies, setGeneratedReplies] = useState<Record<string, string>>({});
  const [generatingCommentId, setGeneratingCommentId] = useState<string | null>(null);
  const [generatingAll, setGeneratingAll] = useState(false);
  const [postingCommentId, setPostingCommentId] = useState<string | null>(null);
  const [postingAll, setPostingAll] = useState(false);
  const [manualReplyText, setManualReplyText] = useState<Record<string, string>>({});
  const [aiError, setAiError] = useState<string | null>(null);
  const initialFetchDone = useRef(false);

  useEffect(() => {
    if (!postId || mode !== "personal") {
      if (postId && mode !== "personal") {
        setError("Complete post view is available for personal profile posts only.");
      }
      setLoading(false);
      return;
    }
    if (initialFetchDone.current) return;
    initialFetchDone.current = true;
    setLoading(true);
    setError(null);
    fetchPersonalPost(postId, {
      includeStats: true,
      includeComments: true,
      commentsLimit: 50,
      forceRefresh: false,
    })
      .then((res) => {
        if (res.success && res.post) {
          setPost(res.post);
          setStats(res.stats ?? null);
          setComments(res.comments ?? []);
          if (res.comments_error) setCommentsError(res.comments_error);
        } else {
          setPost(null);
          setError(res.message ?? "Post not found.");
        }
      })
      .catch((e) => {
        setPost(null);
        setError(e instanceof Error ? e.message : "Failed to load post.");
      })
      .finally(() => setLoading(false));
  }, [postId, mode]);

  const loadComments = (refresh = false) => {
    if (!postId || mode !== "personal") return;
    setCommentsLoading(true);
    setCommentsError(null);
    fetchPostComments(postId, { limit: 50, forceRefresh: refresh, withAuth: true })
      .then((res) => {
        if (res.success && Array.isArray(res.comments)) setComments(res.comments);
        else {
          setComments([]);
          setCommentsError(res.message ?? "Could not load comments.");
        }
      })
      .catch((e) => {
        setComments([]);
        setCommentsError(e instanceof Error ? e.message : "Failed to load comments.");
      })
      .finally(() => setCommentsLoading(false));
  };

  useEffect(() => {
    if (!postId || !post || mode !== "personal") return;
    loadComments(false);
  }, [postId, post, mode]);

  const topLevelComments = comments.filter((c) => !c.replies_count || c.replies_count === 0 ? true : true);
  const flatTopLevel = comments;

  const handleGenerateOne = async (c: LinkedInComment) => {
    setAiError(null);
    setGeneratingCommentId(c.comment_id);
    try {
      const res = await generateAiReplies(
        {
          post_id: postId,
          comments: [{ comment_id: c.comment_id, comment_text: c.text || "" }],
        },
        { withAuth: true }
      );
      if (res?.success && res.generated_replies?.[0]) {
        setGeneratedReplies((prev) => ({
          ...prev,
          [c.comment_id]: res.generated_replies[0].generated_reply,
        }));
      } else setAiError(res?.message ?? "Could not generate reply.");
    } catch (e) {
      setAiError(e instanceof Error ? e.message : "Failed to generate reply.");
    } finally {
      setGeneratingCommentId(null);
    }
  };

  const handleGenerateAll = async () => {
    if (flatTopLevel.length === 0) return;
    setAiError(null);
    setGeneratingAll(true);
    try {
      const BATCH = 10;
      const newReplies: Record<string, string> = {};
      for (let i = 0; i < flatTopLevel.length; i += BATCH) {
        const chunk = flatTopLevel.slice(i, i + BATCH);
        const res = await generateAiReplies(
          {
            post_id: postId,
            comments: chunk.map((c) => ({ comment_id: c.comment_id, comment_text: c.text || "" })),
          },
          { withAuth: true }
        );
        if (res?.success && res.generated_replies) {
          for (const r of res.generated_replies) {
            newReplies[r.comment_id] = r.generated_reply;
          }
        }
      }
      setGeneratedReplies((prev) => ({ ...prev, ...newReplies }));
    } catch (e) {
      setAiError(e instanceof Error ? e.message : "Failed to generate replies.");
    } finally {
      setGeneratingAll(false);
    }
  };

  const handlePostOne = async (commentId: string) => {
    const text = generatedReplies[commentId];
    if (!text) return;
    setAiError(null);
    setPostingCommentId(commentId);
    try {
      const res = await replyToComment(postId, commentId, text, { withAuth: true });
      if (res?.success) {
        setGeneratedReplies((prev) => {
          const next = { ...prev };
          delete next[commentId];
          return next;
        });
        loadComments(true);
      } else setAiError(res?.message ?? "Could not post reply.");
    } catch (e) {
      setAiError(e instanceof Error ? e.message : "Failed to post reply.");
    } finally {
      setPostingCommentId(null);
    }
  };

  const handleManualReply = async (commentId: string) => {
    const text = (manualReplyText[commentId] || "").trim();
    if (!text) return;
    setAiError(null);
    setPostingCommentId(commentId);
    try {
      const res = await replyToComment(postId, commentId, text, { withAuth: true });
      if (res?.success) {
        setManualReplyText((prev) => {
          const next = { ...prev };
          delete next[commentId];
          return next;
        });
        loadComments(true);
      } else setAiError(res?.message ?? "Could not post reply.");
    } catch (e) {
      setAiError(e instanceof Error ? e.message : "Failed to post reply.");
    } finally {
      setPostingCommentId(null);
    }
  };

  const handlePostAll = async () => {
    const entries = flatTopLevel
      .filter((c) => generatedReplies[c.comment_id])
      .map((c) => ({ commentId: c.comment_id, text: generatedReplies[c.comment_id] }));
    if (entries.length === 0) return;
    setAiError(null);
    setPostingAll(true);
    try {
      for (const { commentId, text } of entries) {
        await replyToComment(postId, commentId, text, { withAuth: true });
      }
      setGeneratedReplies({});
      loadComments(true);
    } catch (e) {
      setAiError(e instanceof Error ? e.message : "Failed to post replies.");
    } finally {
      setPostingAll(false);
    }
  };

  if (!postId) {
    return (
      <div className="p-6 md:p-10 xl:p-12 2xl:p-16 min-h-full">
        <Link href="/published-posts" className="inline-flex items-center gap-2 text-slate-600 hover:text-primary font-bold text-sm mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to Published Posts
        </Link>
        <p className="text-slate-500">Invalid post.</p>
      </div>
    );
  }

  if (mode !== "personal") {
    return (
      <div className="p-6 md:p-10 xl:p-12 2xl:p-16 min-h-full">
        <Link href="/published-posts" className="inline-flex items-center gap-2 text-slate-600 hover:text-primary font-bold text-sm mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to Published Posts
        </Link>
        <p className="text-slate-500">Complete post view is available for personal profile posts only.</p>
      </div>
    );
  }

  if (loading && !post) {
    return (
      <div className="p-6 md:p-10 xl:p-12 2xl:p-16 min-h-full">
        <Skeleton className="h-6 w-40 mb-6" rounded="md" />
        <Skeleton className="h-80 w-full rounded-2xl" />
      </div>
    );
  }

  if ((error && !post) || !post) {
    return (
      <div className="p-6 md:p-10 xl:p-12 2xl:p-16 min-h-full">
        <Link href="/published-posts" className="inline-flex items-center gap-2 text-slate-600 hover:text-primary font-bold text-sm mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to Published Posts
        </Link>
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-800">
          <p className="font-bold">{error ?? "Post not found."}</p>
        </div>
      </div>
    );
  }

  const content = post.content as Record<string, unknown> | null | undefined;
  const postType = post.post_type ?? "text";
  const { imageUrls, videoUrl, thumbnailUrl } = getMediaFromContent(content, postType);
  const firstImageUrl = imageUrls[0];
  const isVideo = postType === "video";
  const isImage = postType === "image" || postType === "carousel";
  const isDocument = postType === "document";

  return (
    <div className="p-6 md:p-10 xl:p-12 2xl:p-16 min-h-full">
      <div className="max-w-4xl xl:max-w-5xl 2xl:max-w-6xl mx-auto space-y-6 xl:space-y-8">
        <Link href="/published-posts" className="inline-flex items-center gap-2 text-slate-600 hover:text-primary font-bold text-sm">
          <ArrowLeft className="w-4 h-4" /> Back to Published Posts
        </Link>

        {/* Post content */}
        <div className="rounded-2xl border border-slate-100 bg-white overflow-hidden shadow-sm">
          {(firstImageUrl || videoUrl || thumbnailUrl) && (isImage || isVideo || (isDocument && firstImageUrl)) && (
            <div className="relative w-full aspect-video min-h-[200px] bg-slate-100">
              {isVideo && (videoUrl || thumbnailUrl) && (
                <div className="w-full h-full">
                  {videoUrl ? (
                    <video src={videoUrl} poster={thumbnailUrl} controls playsInline className="w-full h-full object-contain" />
                  ) : (
                    <img src={thumbnailUrl} alt="" className="w-full h-full object-contain" />
                  )}
                </div>
              )}
              {(isImage || isDocument) && firstImageUrl && (
                imageUrls.length === 1 ? (
                  <img src={firstImageUrl} alt="" className="w-full h-full object-contain" />
                ) : (
                  <div className="grid grid-cols-2 gap-px w-full h-full">
                    {imageUrls.slice(0, 4).map((url, i) => (
                      <img key={i} src={url} alt="" className="w-full h-full object-contain bg-slate-200" />
                    ))}
                  </div>
                )
              )}
            </div>
          )}
          <div className="p-6 md:p-8">
            <p className="text-slate-500 text-sm mb-2 capitalize">{postType} · {formatPostDate(post.published_at ?? post.created_at)}</p>
            <p className="text-slate-800 text-base whitespace-pre-wrap leading-relaxed">{post.commentary || "No text"}</p>
          </div>
        </div>

        {/* Stats */}
        <div className="rounded-2xl border border-slate-100 bg-white overflow-hidden shadow-sm p-6">
          <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Eye className="w-5 h-5 text-primary" /> Post status
          </h2>
          {loading ? (
            <div className="flex items-center gap-2 text-slate-500"><Loader2 className="w-5 h-5 animate-spin" /> Loading stats…</div>
          ) : stats ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {typeof stats.impression_count === "number" && (
                <div><p className="text-slate-500 text-sm">Impressions</p><p className="font-bold text-slate-900">{stats.impression_count.toLocaleString()}</p></div>
              )}
              {typeof stats.like_count === "number" && (
                <div><p className="text-slate-500 text-sm">Likes</p><p className="font-bold text-slate-900">{stats.like_count.toLocaleString()}</p></div>
              )}
              {typeof stats.comment_count === "number" && (
                <div><p className="text-slate-500 text-sm">Comments</p><p className="font-bold text-slate-900">{stats.comment_count.toLocaleString()}</p></div>
              )}
              {typeof stats.share_count === "number" && (
                <div><p className="text-slate-500 text-sm">Shares</p><p className="font-bold text-slate-900">{stats.share_count.toLocaleString()}</p></div>
              )}
              {typeof stats.engagement === "number" && (
                <div><p className="text-slate-500 text-sm">Engagement</p><p className="font-bold text-slate-900">{(stats.engagement * 100).toFixed(2)}%</p></div>
              )}
            </div>
          ) : (
            <p className="text-slate-500 text-sm">No stats available.</p>
          )}
          <a href={getLinkedInPostUrl(postId)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 mt-4 text-primary font-bold text-sm hover:underline">
            View on LinkedIn <ExternalLink className="w-4 h-4" />
          </a>
        </div>

        {/* Comments */}
        <div className="rounded-2xl border border-slate-100 bg-white overflow-hidden shadow-sm">
          <div className="p-4 xl:p-6 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-primary" />
              Comments {comments.length > 0 && <span className="text-slate-500 font-normal">({comments.length})</span>}
            </h2>
            <div className="flex flex-wrap gap-2">
              {flatTopLevel.length > 0 && (
                <>
                  <button type="button" onClick={handleGenerateAll} disabled={generatingAll || commentsLoading}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl border border-primary/30 bg-primary/5 hover:bg-primary/10 text-primary text-sm font-bold disabled:opacity-50">
                    <Sparkles className={`w-4 h-4 ${generatingAll ? "animate-pulse" : ""}`} /> {generatingAll ? "Generating…" : "Generate all"}
                  </button>
                  {Object.keys(generatedReplies).length > 0 && (
                    <button type="button" onClick={handlePostAll} disabled={postingAll}
                      className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white hover:opacity-90 text-sm font-bold disabled:opacity-50">
                      <Send className={`w-4 h-4 ${postingAll ? "animate-pulse" : ""}`} /> {postingAll ? "Posting…" : "Post all"}
                    </button>
                  )}
                </>
              )}
              <button type="button" onClick={() => loadComments(true)} disabled={commentsLoading}
                className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-bold disabled:opacity-50">
                <RefreshCw className={`w-4 h-4 ${commentsLoading ? "animate-spin" : ""}`} /> {commentsLoading ? "Loading…" : "Refresh"}
              </button>
            </div>
          </div>
          {aiError && (
            <div className="px-4 xl:px-6 py-3 bg-red-50 border-b border-red-100 text-red-700 text-sm">{aiError}</div>
          )}
          {commentsLoading && comments.length === 0 ? (
            <div className="p-8 flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
          ) : commentsError && comments.length === 0 ? (
            <div className="p-8 text-center text-slate-500">{commentsError}</div>
          ) : comments.length === 0 ? (
            <div className="p-8 text-center text-slate-500">No comments yet. Click Refresh to fetch from LinkedIn.</div>
          ) : (
            <ul className="divide-y divide-slate-100 max-h-[480px] overflow-y-auto">
              {comments.map((c) => (
                <li key={c.comment_id} className="p-4 xl:p-5">
                  <div className="flex gap-3">
                    <div className="w-9 h-9 rounded-full bg-slate-200 shrink-0 flex items-center justify-center">
                      <MessageCircle className="w-4 h-4 text-slate-400" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-slate-900 text-sm">Comment</span>
                        <span className="text-slate-400 text-xs">{formatCommentDate(c.created_at)}</span>
                      </div>
                      <p className="text-slate-700 text-sm whitespace-pre-wrap">{c.text || "(no text)"}</p>
                      {(c.like_count ?? 0) > 0 && (
                        <div className="flex items-center gap-1 mt-1 text-slate-500 text-xs">
                          <ThumbsUp className="w-3.5 h-3.5" /> {c.like_count}
                        </div>
                      )}
                      <div className="mt-3 space-y-2">
                        {generatedReplies[c.comment_id] ? (
                          <>
                            <div className="rounded-lg bg-slate-50 border border-slate-100 p-3 text-slate-700 text-sm">{generatedReplies[c.comment_id]}</div>
                            <div className="flex flex-wrap gap-2">
                              <button type="button" onClick={() => handlePostOne(c.comment_id)}
                                disabled={postingCommentId === c.comment_id || postingAll}
                                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-primary text-white text-sm font-bold hover:opacity-90 disabled:opacity-50">
                                <Send className="w-3.5 h-3.5" /> {postingCommentId === c.comment_id ? "Posting…" : "Post reply"}
                              </button>
                            </div>
                          </>
                        ) : (
                          <div className="flex flex-wrap gap-2 items-end">
                            <button type="button" onClick={() => handleGenerateOne(c)}
                              disabled={generatingCommentId === c.comment_id || generatingAll}
                              className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-primary/30 bg-primary/5 text-primary text-sm font-bold hover:bg-primary/10 disabled:opacity-50">
                              <Sparkles className={`w-3.5 h-3.5 ${generatingCommentId === c.comment_id ? "animate-pulse" : ""}`} /> AI reply
                            </button>
                            <div className="flex-1 min-w-[200px] flex gap-2">
                              <input
                                type="text"
                                value={manualReplyText[c.comment_id] ?? ""}
                                onChange={(e) => setManualReplyText((p) => ({ ...p, [c.comment_id]: e.target.value }))}
                                placeholder="Reply manually…"
                                className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm"
                              />
                              <button type="button" onClick={() => handleManualReply(c.comment_id)}
                                disabled={!((manualReplyText[c.comment_id] ?? "").trim()) || postingCommentId === c.comment_id}
                                className="px-3 py-2 rounded-lg bg-slate-800 text-white text-sm font-bold hover:bg-slate-700 disabled:opacity-50">
                                <Send className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                      {c.replies && c.replies.length > 0 && (
                        <ul className="mt-3 pl-4 border-l-2 border-slate-100 space-y-2">
                          {c.replies.map((r) => (
                            <li key={r.comment_id} className="text-sm">
                              <p className="text-slate-600">{r.text || "(no text)"}</p>
                              <span className="text-slate-400 text-xs">{formatCommentDate(r.created_at)}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

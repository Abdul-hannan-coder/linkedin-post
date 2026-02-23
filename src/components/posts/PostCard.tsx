"use client";

import Link from "next/link";
import { FileText, Image as ImageIcon, Video, Play, Bot, Loader2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { LinkedInPersonalPost, LinkedInOrganizationPost } from "@/lib/hooks/linkedin/posts/types";

export function formatPostDate(s: string | null | undefined): string {
  if (!s) return "—";
  try {
    const d = new Date(s);
    return d.toLocaleDateString(undefined, { dateStyle: "medium" });
  } catch {
    return "—";
  }
}

/** Extract image URLs and video URL/thumbnail from post content (matches API response shape). */
export function getMediaFromContent(
  content: Record<string, unknown> | null | undefined,
  _postType: string | undefined
): { imageUrls: string[]; videoUrl?: string; thumbnailUrl?: string } {
  const imageUrls: string[] = [];
  let videoUrl: string | undefined;
  let thumbnailUrl: string | undefined;

  if (!content || typeof content !== "object") return { imageUrls, videoUrl, thumbnailUrl };

  const postImages = content.postImages as Array<Record<string, unknown>> | undefined;
  if (Array.isArray(postImages)) {
    for (const img of postImages) {
      if (!img || typeof img !== "object") continue;
      const u = (img.url ?? img.imageUrl ?? img.image ?? img.src) as string | undefined;
      if (typeof u === "string" && u.startsWith("http")) imageUrls.push(u);
    }
  }

  const postVideo = content.postVideo as Record<string, unknown> | undefined;
  if (postVideo && typeof postVideo === "object") {
    videoUrl = (postVideo.videoUrl ?? postVideo.url ?? postVideo.src) as string | undefined;
    thumbnailUrl = (postVideo.thumbnailUrl ?? postVideo.thumbnail ?? postVideo.poster ?? postVideo.thumb) as string | undefined;
  }

  const documentData = content.document as Record<string, unknown> | null | undefined;
  if (documentData && typeof documentData === "object" && imageUrls.length === 0) {
    const coverPages = documentData.coverPages as Array<Record<string, unknown>> | undefined;
    if (Array.isArray(coverPages)) {
      for (const page of coverPages) {
        const urls = page.imageUrls as string[] | undefined;
        if (Array.isArray(urls)) {
          for (const u of urls) {
            if (typeof u === "string" && u.startsWith("http")) imageUrls.push(u);
          }
        }
      }
    }
  }

  const entities = content.contentEntities as Array<Record<string, unknown>> | undefined;
  if (Array.isArray(entities) && imageUrls.length === 0 && !videoUrl) {
    for (const e of entities) {
      if (!e || typeof e !== "object") continue;
      const loc = e.entityLocation as string | undefined;
      const entity = (e.entity ?? "") as string;
      if (typeof loc === "string" && loc.startsWith("http")) {
        if (entity.toLowerCase().includes("video")) {
          videoUrl = loc;
        } else {
          imageUrls.push(loc);
        }
      }
      const thumbs = e.thumbnails as Array<Record<string, unknown>> | undefined;
      if (Array.isArray(thumbs) && thumbs[0] && typeof thumbs[0] === "object") {
        const t = (thumbs[0].url ?? thumbs[0].image) as string | undefined;
        if (typeof t === "string" && t.startsWith("http")) thumbnailUrl = t;
      }
    }
  }

  const multiImage = content.multiImage as Record<string, unknown> | undefined;
  if (multiImage && typeof multiImage === "object") {
    const images = multiImage.images as Array<Record<string, unknown>> | undefined;
    if (Array.isArray(images) && imageUrls.length === 0) {
      for (const img of images) {
        const u = (img?.url ?? img?.id) as string | undefined;
        if (typeof u === "string" && u.startsWith("http")) imageUrls.push(u);
      }
    }
  }

  const article = content.article as Record<string, unknown> | undefined;
  if (article && typeof article === "object" && !thumbnailUrl) {
    thumbnailUrl = (article.thumbnail ?? article.image) as string | undefined;
  }

  return { imageUrls, videoUrl, thumbnailUrl };
}

export function PostCard({
  post,
  showSeeCompletePost,
  commentWatchEnabled,
  onToggleCommentWatch,
  commentWatchLoading,
}: {
  post: LinkedInPersonalPost | LinkedInOrganizationPost;
  /** When true, show "See complete post" link (post content, stats, comments, reply options) */
  showSeeCompletePost?: boolean;
  /** Whether AI comment watcher is enabled for this post */
  commentWatchEnabled?: boolean;
  /** Callback when user toggles AI comment watcher (enable or disable) */
  onToggleCommentWatch?: (post: LinkedInPersonalPost | LinkedInOrganizationPost) => void;
  /** Whether the comment watch toggle is in loading state */
  commentWatchLoading?: boolean;
}) {
  const commentary = "commentary" in post ? (post.commentary as string | undefined) : undefined;
  const postType = "post_type" in post ? (post.post_type as string | undefined) : undefined;
  const publishedAt = "published_at" in post ? (post.published_at as string | undefined) : undefined;
  const content = "content" in post ? (post.content as Record<string, unknown> | null | undefined) : undefined;
  const postId = "post_id" in post ? (post.post_id as string | undefined) : undefined;
  const { imageUrls, videoUrl, thumbnailUrl } = getMediaFromContent(content, postType);
  const firstImageUrl = imageUrls[0];
  const isVideo = postType === "video";
  const isImage = postType === "image" || postType === "carousel";
  const isDocument = postType === "document";

  return (
    <Card className="overflow-hidden">
      {(firstImageUrl || videoUrl || thumbnailUrl) && (isImage || isVideo || (isDocument && firstImageUrl)) && (
        <div className="relative w-full aspect-video min-h-[200px] bg-slate-100">
          {isVideo && (videoUrl || thumbnailUrl) && (
            <>
              {videoUrl ? (
                <div className="relative w-full h-full flex flex-col">
                  <video
                    src={videoUrl}
                    poster={thumbnailUrl}
                    controls
                    playsInline
                    preload="auto"
                    className="w-full h-full min-h-0 flex-1 object-contain bg-black"
                    controlsList="play pause volume fullscreen"
                  />
                  <a
                    href={videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute bottom-2 right-2 rounded bg-black/60 px-2 py-1 text-xs text-white hover:bg-black/80"
                  >
                    Open in new tab
                  </a>
                </div>
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-slate-200">
                  <a
                    href={thumbnailUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-col items-center gap-2 text-slate-600"
                  >
                    <img
                      src={thumbnailUrl}
                      alt="Video thumbnail"
                      className="max-w-full max-h-full object-contain"
                    />
                    <span className="flex items-center gap-1 text-sm">
                      <Play className="w-5 h-5" /> Play video
                    </span>
                  </a>
                </div>
              )}
            </>
          )}
          {(isImage || isDocument) && firstImageUrl && (
            <>
              {imageUrls.length === 1 ? (
                <img src={firstImageUrl} alt="" className="w-full h-full object-contain" />
              ) : (
                <div className="grid grid-cols-2 gap-px w-full h-full">
                  {imageUrls.slice(0, 4).map((url, i) => (
                    <div key={i} className="relative bg-slate-200 min-h-0">
                      <img
                        src={url}
                        alt=""
                        className="absolute inset-0 w-full h-full object-contain"
                      />
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}

      <CardHeader className="py-3 px-4 flex flex-row items-center gap-2 text-slate-500 text-sm">
        {postType === "video" && <Video className="w-4 h-4" aria-hidden />}
        {(postType === "image" || postType === "carousel") && <ImageIcon className="w-4 h-4" aria-hidden />}
        {postType === "document" && <FileText className="w-4 h-4" aria-hidden />}
        <span className="capitalize">{postType ?? "post"}</span>
        <span>·</span>
        <span>{formatPostDate(publishedAt)}</span>
      </CardHeader>
      <CardContent className="px-4 pb-4 pt-0 space-y-3">
        <p className="text-slate-800 line-clamp-5 text-[15px] leading-snug whitespace-pre-wrap">
          {commentary || "No text"}
        </p>
        <div className="flex flex-wrap gap-2">
          {postId && showSeeCompletePost && (
            <Link href={`/posts/${encodeURIComponent(postId)}`} className="flex-1 min-w-0">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="gap-2 w-full"
              >
                <ExternalLink className="w-4 h-4" />
                See complete post
              </Button>
            </Link>
          )}
          {postId && onToggleCommentWatch && (
            <Button
              type="button"
              variant={commentWatchEnabled ? "default" : "outline"}
              size="sm"
              className="gap-2 flex-1 min-w-0"
              onClick={() => onToggleCommentWatch(post)}
              disabled={!!commentWatchLoading}
            >
              {commentWatchLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Bot className="w-4 h-4" />
              )}
              {commentWatchEnabled ? "AI watch on" : "Enable AI watch"}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

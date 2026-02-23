"use client";

import { useState, useRef, useEffect, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Image as ImageIcon,
  Video as VideoIcon,
  Type,
  Check,
  Upload,
  Send as SendIcon,
  Globe,
  Users,
  Sparkles,
  Database,
  X,
  Loader2,
  AlertCircle,
  CheckCircle2,
  LayoutGrid,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useLinkedInContext } from "@/lib/hooks/linkedin/context/LinkedInContext";
import { useSearchParams } from "next/navigation";
import {
  ideaToPost,
  enhanceContent,
  imageToContent,
  videoToContent,
  contentToImage,
  editImage,
} from "@/lib/hooks/linkedin/content-generator/api";
import {
  createPersonalTextPost,
  createOrganizationTextPost,
  createPersonalImagePost,
  createOrganizationImagePost,
  createPersonalVideoPost,
  createOrganizationVideoPost,
  createPersonalCarouselPost,
  createOrganizationCarouselPost,
} from "@/lib/hooks/linkedin/posting/api";
import {
  fetchLinkedInMedia,
  uploadLinkedInMedia,
} from "@/lib/hooks/linkedin/media/api";
import type { MediaItem } from "@/lib/hooks/linkedin/media/types";

type PostType = "text" | "image" | "video" | "carousel";
type Visibility = "PUBLIC" | "CONNECTIONS";

function PostPageContent() {
  const searchParams = useSearchParams();
  const { mode, selectedOrganizationId } = useLinkedInContext();
  const pageId = mode === "organization" ? selectedOrganizationId ?? undefined : undefined;

  const [postType, setPostType] = useState<PostType>("text");
  const [content, setContent] = useState("");
  const [visibility, setVisibility] = useState<Visibility>("PUBLIC");
  const [scheduleDatetime, setScheduleDatetime] = useState("");
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [selectedMediaId, setSelectedMediaId] = useState<string | null>(null);
  const [selectedMediaIds, setSelectedMediaIds] = useState<string[]>([]);
  const [selectedMediaItems, setSelectedMediaItems] = useState<MediaItem[]>([]);
  const [showSuccess, setShowSuccess] = useState(false);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastPostUrl, setLastPostUrl] = useState<string | null>(null);

  const [showStorageModal, setShowStorageModal] = useState(false);
  const [storageMedia, setStorageMedia] = useState<MediaItem[]>([]);
  const [loadingStorage, setLoadingStorage] = useState(false);

  const [showGenerateIdeaModal, setShowGenerateIdeaModal] = useState(false);
  const [showAIModal, setShowAIModal] = useState(false);
  const [showGenerateImageModal, setShowGenerateImageModal] = useState(false);
  const [showEditImageModal, setShowEditImageModal] = useState(false);
  const [showImageToContentModal, setShowImageToContentModal] = useState(false);
  const [showVideoToContentModal, setShowVideoToContentModal] = useState(false);
  const [showPostingModal, setShowPostingModal] = useState(false);
  const [postingSuccess, setPostingSuccess] = useState(false);

  const [postIdea, setPostIdea] = useState("");
  const [additionalRequirements, setAdditionalRequirements] = useState("");
  const [aiInput, setAiInput] = useState("");
  const [imageContent, setImageContent] = useState("");
  const [imageRequirements, setImageRequirements] = useState("");
  const [useExistingContent, setUseExistingContent] = useState(true);
  const [editImageRequirements, setEditImageRequirements] = useState("");
  const [selectedImageForEdit, setSelectedImageForEdit] = useState<string | null>(null);
  const [expandedContent, setExpandedContent] = useState<Record<string, boolean>>({});

  const [loadingIdea, setLoadingIdea] = useState(false);
  const [loadingEnhance, setLoadingEnhance] = useState(false);
  const [loadingContentToImage, setLoadingContentToImage] = useState(false);
  const [loadingEditImage, setLoadingEditImage] = useState(false);
  const [loadingImageToContent, setLoadingImageToContent] = useState(false);
  const [loadingVideoToContent, setLoadingVideoToContent] = useState(false);

  const [lastEditedImage, setLastEditedImage] = useState<{ old_image_url: string; new_image_url: string; new_media_id: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const canPost =
    mode === "personal" ||
    (mode === "organization" && !!selectedOrganizationId);

  useEffect(() => {
    const mediaId = searchParams.get("media_id");
    const mediaType = searchParams.get("media_type");
    const postTypeParam = searchParams.get("post_type");
    if (mediaId && mediaType) {
      fetchLinkedInMedia({ limit: 200 })
        .then((res) => {
          const item = res.media?.find((m) => m.media_id === mediaId);
          if (item?.public_url) {
            setSelectedMediaId(mediaId);
            setPreviewUrls([item.public_url]);
            if (postTypeParam && ["image", "video", "carousel"].includes(postTypeParam)) {
              setPostType(postTypeParam as PostType);
            } else {
              setPostType(mediaType === "video" ? "video" : "image");
            }
            const url = new URL(window.location.href);
            url.searchParams.delete("media_id");
            url.searchParams.delete("media_type");
            url.searchParams.delete("post_type");
            window.history.replaceState({}, "", url.toString());
          }
        })
        .catch(() => {});
    }
  }, [searchParams]);

  useEffect(() => {
    if (showSuccess) {
      const t = setTimeout(() => setShowSuccess(false), 5000);
      return () => clearTimeout(t);
    }
  }, [showSuccess]);

  useEffect(() => {
    if (!showStorageModal) return;
    let cancelled = false;
    setLoadingStorage(true);
    fetchLinkedInMedia({
      media_type: postType === "image" || postType === "carousel" ? "image" : postType === "video" ? "video" : undefined,
      limit: 100,
      forceRefresh: false,
    })
      .then((res) => {
        if (!cancelled) setStorageMedia(res.media ?? []);
      })
      .finally(() => {
        if (!cancelled) setLoadingStorage(false);
      });
    return () => {
      cancelled = true;
    };
  }, [showStorageModal, postType]);

  const handleGenerateFromIdea = async () => {
    if (!postIdea.trim()) return;
    setLoadingIdea(true);
    setError(null);
    try {
      const res = await ideaToPost(postIdea.trim(), {
        pageId,
        userRequirements: additionalRequirements.trim() || undefined,
      });
      const text = res.headline ? `${res.headline}\n\n${res.post_text || ""}` : (res.post_text || "");
      setContent(text);
      if (res.image_url && res.media_id) {
        setPostType("image");
        setSelectedMediaId(res.media_id);
        setPreviewUrls([res.image_url]);
      }
      setShowGenerateIdeaModal(false);
      setPostIdea("");
      setAdditionalRequirements("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Generate failed");
    } finally {
      setLoadingIdea(false);
    }
  };

  const handleEnhanceContent = async () => {
    if (!content.trim()) return;
    setLoadingEnhance(true);
    setError(null);
    try {
      const res = await enhanceContent({
        content: content.trim(),
        pageId,
        userRequirements: aiInput.trim() || undefined,
      });
      if (res.content) setContent(res.content);
      setShowAIModal(false);
      setAiInput("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Enhance failed");
    } finally {
      setLoadingEnhance(false);
    }
  };

  const handleGenerateImage = async () => {
    const contentToUse = useExistingContent ? content.trim() : imageContent.trim();
    if (!contentToUse) return;
    setLoadingContentToImage(true);
    setError(null);
    try {
      const res = await contentToImage(contentToUse, {
        pageId,
        userRequirements: imageRequirements.trim() || undefined,
      });
      if (res.image_url && res.media_id) {
        setSelectedMediaId(res.media_id);
        setPreviewUrls([res.image_url]);
        if (postType === "text") setPostType("image");
      }
      setShowGenerateImageModal(false);
      setImageContent("");
      setImageRequirements("");
      setUseExistingContent(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Generate image failed");
    } finally {
      setLoadingContentToImage(false);
    }
  };

  const handleEditImageSubmit = async () => {
    if (!selectedImageForEdit || !editImageRequirements.trim()) return;
    setLoadingEditImage(true);
    setError(null);
    setLastEditedImage(null);
    try {
      const res = await editImage(selectedImageForEdit, editImageRequirements.trim(), {
        pageId,
        referenceContent: content.trim() || undefined,
      });
      if (res.image_url && res.media_id) {
        setLastEditedImage({
          old_image_url: selectedImageForEdit,
          new_image_url: res.image_url,
          new_media_id: res.media_id,
        });
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Edit image failed");
    } finally {
      setLoadingEditImage(false);
    }
  };

  const handleChooseEditedImage = (useNew: boolean) => {
    if (lastEditedImage && useNew) {
      setSelectedMediaId(lastEditedImage.new_media_id);
      setPreviewUrls([lastEditedImage.new_image_url]);
    }
    setShowEditImageModal(false);
    setEditImageRequirements("");
    setSelectedImageForEdit(null);
    setLastEditedImage(null);
  };

  const handleSelectImageForEdit = (url: string) => {
    setSelectedImageForEdit(url);
    setShowEditImageModal(true);
  };

  const handleGenerateContentFromImage = async () => {
    if (!selectedMediaId || !previewUrls[0]) return;
    setLoadingImageToContent(true);
    setError(null);
    try {
      const res = await imageToContent(previewUrls[0], { pageId });
      const parts = [res.headline, res.post_text].filter(Boolean);
      if (res.hashtags?.length) parts.push(res.hashtags.join(" "));
      setContent(parts.join("\n\n"));
      setShowImageToContentModal(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Image to content failed");
    } finally {
      setLoadingImageToContent(false);
    }
  };

  const handleGenerateContentFromVideo = async () => {
    if (!selectedMediaId || !previewUrls[0]) return;
    setLoadingVideoToContent(true);
    setError(null);
    try {
      const res = await videoToContent(previewUrls[0], { pageId });
      const parts = [res.headline, res.post_text].filter(Boolean);
      if (res.hashtags?.length) parts.push(res.hashtags.join(" "));
      setContent(parts.join("\n\n"));
      setShowVideoToContentModal(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Video to content failed");
    } finally {
      setLoadingVideoToContent(false);
    }
  };

  const handleSelectFromStorage = (media: MediaItem) => {
    if (postType === "carousel") {
      const isSelected = selectedMediaIds.includes(media.media_id);
      if (isSelected) {
        setSelectedMediaIds((prev) => prev.filter((id) => id !== media.media_id));
        setSelectedMediaItems((prev) => prev.filter((item) => item.media_id !== media.media_id));
        setPreviewUrls((prev) => {
          const idx = selectedMediaItems.findIndex((item) => item.media_id === media.media_id);
          return prev.filter((_, i) => i !== idx);
        });
      } else {
        if (selectedMediaIds.length >= 20) return;
        setSelectedMediaIds((prev) => [...prev, media.media_id]);
        setSelectedMediaItems((prev) => [...prev, media]);
        setPreviewUrls((prev) => [...prev, media.public_url]);
      }
      return;
    }
    setSelectedMediaId(media.media_id);
    setPreviewUrls([media.public_url]);
    setSelectedMediaIds([]);
    setSelectedMediaItems([]);
    if (postType === "text") {
      setPostType(media.media_type === "video" ? "video" : "image");
    }
    setShowStorageModal(false);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;
    if (postType === "carousel") {
      const toUpload = Array.from(files).slice(0, 20 - selectedMediaIds.length);
      const newIds: string[] = [];
      const newItems: MediaItem[] = [];
      const newUrls: string[] = [];
      for (let i = 0; i < toUpload.length; i++) {
        const file = toUpload[i];
        if (!file.type.startsWith("image/")) continue;
        try {
          const form = new FormData();
          form.append("media_type", "image");
          form.append("media", file);
          const result = await uploadLinkedInMedia(form);
          if (result.success && "media_id" in result && result.media_id && "public_url" in result && result.public_url) {
            newIds.push(result.media_id);
            newItems.push({ media_id: result.media_id, media_type: "image", public_url: result.public_url, filename: file.name, uploaded_at: new Date().toISOString() });
            newUrls.push(result.public_url);
          }
        } catch {
          // skip failed
        }
      }
      if (newIds.length > 0) {
        setSelectedMediaIds((prev) => [...prev, ...newIds].slice(0, 20));
        setSelectedMediaItems((prev) => [...prev, ...newItems].slice(0, 20));
        setPreviewUrls((prev) => [...prev, ...newUrls].slice(0, 20));
      }
    } else {
      const file = files[0];
      const isVideo = file.type.startsWith("video/");
      const form = new FormData();
      form.append("media_type", isVideo ? "video" : "image");
      form.append("media", file);
      try {
        const result = await uploadLinkedInMedia(form);
        if (result.success && "media_id" in result && result.media_id && "public_url" in result && result.public_url) {
          setSelectedMediaId(result.media_id);
          setPreviewUrls([result.public_url]);
          if (postType === "text") setPostType(isVideo ? "video" : "image");
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Upload failed");
      }
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeFile = (index: number) => {
    if (postType === "carousel" && selectedMediaItems.length > 0) {
      const item = selectedMediaItems[index];
      if (item) {
        setSelectedMediaIds((prev) => prev.filter((id) => id !== item.media_id));
        setSelectedMediaItems((prev) => prev.filter((_, i) => i !== index));
        setPreviewUrls((prev) => prev.filter((_, i) => i !== index));
      }
    } else {
      setPreviewUrls((prev) => prev.filter((_, i) => i !== index));
      if (previewUrls.length <= 1) setSelectedMediaId(null);
    }
  };

  const handlePost = async () => {
    if (mode === "organization" && !selectedOrganizationId) {
      setError("Please select an organization from the header");
      return;
    }
    setShowPostingModal(true);
    setPostingSuccess(false);
    setError(null);
    setPosting(true);
    try {
      const sched = scheduleDatetime.trim() || undefined;
      let res: { post_url?: string; success?: boolean; message?: string } | null = null;

      if (postType === "text") {
        if (!content.trim()) {
          setError("Enter post text");
          setPosting(false);
          setShowPostingModal(false);
          return;
        }
        const payload = { text: content.trim(), visibility, scheduled_time: sched };
        res =
          mode === "personal"
            ? await createPersonalTextPost(payload)
            : await createOrganizationTextPost(selectedOrganizationId!, payload);
      } else if (postType === "image" && selectedMediaId) {
        if (mode === "personal") {
          const form = new FormData();
          form.append("image_id", selectedMediaId);
          form.append("visibility", visibility);
          if (content.trim()) form.append("text", content.trim());
          if (sched) form.append("scheduled_time", sched);
          res = await createPersonalImagePost(form);
        } else {
          res = await createOrganizationImagePost(selectedOrganizationId!, {
            media_id: selectedMediaId,
            text: content.trim() || undefined,
            visibility,
          });
        }
      } else if (postType === "video" && selectedMediaId) {
        if (mode === "personal") {
          const form = new FormData();
          form.append("video_id", selectedMediaId);
          form.append("visibility", visibility);
          if (content.trim()) form.append("text", content.trim());
          if (sched) form.append("scheduled_time", sched);
          res = await createPersonalVideoPost(form);
        } else {
          res = await createOrganizationVideoPost(selectedOrganizationId!, {
            media_id: selectedMediaId,
            text: content.trim() || undefined,
            visibility,
          });
        }
      } else if (postType === "carousel" && selectedMediaIds.length >= 2) {
        if (mode === "personal") {
          const form = new FormData();
          form.append("image_ids", selectedMediaIds.join(","));
          form.append("visibility", visibility);
          if (content.trim()) form.append("text", content.trim());
          if (sched) form.append("scheduled_time", sched);
          res = await createPersonalCarouselPost(form);
        } else {
          res = await createOrganizationCarouselPost(selectedOrganizationId!, {
            media_ids: selectedMediaIds,
            text: content.trim() || undefined,
            visibility,
          });
        }
      } else {
        setError("Select media or enter content");
        setPosting(false);
        setShowPostingModal(false);
        return;
      }

      if (res?.post_url || res?.success) {
        setPostingSuccess(true);
        setShowSuccess(true);
        setLastPostUrl(res?.post_url ?? null);
        setContent("");
        setPreviewUrls([]);
        setSelectedMediaId(null);
        setSelectedMediaIds([]);
        setSelectedMediaItems([]);
        setTimeout(() => {
          setShowPostingModal(false);
          setPostingSuccess(false);
        }, 1500);
      } else {
        setError(res?.message ?? "Post failed");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Post failed");
    } finally {
      setPosting(false);
      setShowPostingModal(false);
    }
  };

  const postTypes: { id: PostType; title: string; sub: string; icon: typeof Type }[] = [
    { id: "text", title: "Text", sub: "Post text only", icon: Type },
    { id: "image", title: "Photo", sub: "Post a photo", icon: ImageIcon },
    { id: "video", title: "Video", sub: "Post a video", icon: VideoIcon },
    { id: "carousel", title: "Carousel", sub: "Post 2–20 images", icon: LayoutGrid },
  ];

  if (mode === "organization" && !selectedOrganizationId) {
    return (
      <div className="p-6 md:p-10 min-h-full">
        <div className="max-w-4xl mx-auto">
          <div className="bg-yellow-50 border-2 border-yellow-200 rounded-2xl p-6 flex items-start gap-4">
            <AlertCircle className="w-6 h-6 text-yellow-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-yellow-900 mb-1">Organization required</h3>
              <p className="text-yellow-800">Please select an organization from the header to create a post.</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-3 sm:p-4 md:p-6 lg:p-8 min-h-screen">
      <div className="mb-6 sm:mb-8 md:mb-10">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 mb-2 tracking-tight">Create Post</h1>
        <p className="text-xs sm:text-sm text-slate-500 font-bold">Compose and publish to your LinkedIn profile or organization</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_400px] gap-4 sm:gap-6 md:gap-8 lg:gap-10 items-start">
        {/* Editor */}
        <div className="space-y-4 sm:space-y-6 md:space-y-8">
          <section>
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 sm:mb-4 ml-1">Select Post Type</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
              {postTypes.map((type) => {
                const isActive = postType === type.id;
                return (
                  <button
                    key={type.id}
                    onClick={() => {
                      setPostType(type.id);
                      if (type.id === "text") {
                        setPreviewUrls([]);
                        setSelectedMediaId(null);
                        setSelectedMediaIds([]);
                        setSelectedMediaItems([]);
                      } else if (type.id === "carousel") {
                        setSelectedMediaId(null);
                      } else {
                        setSelectedMediaIds([]);
                        setSelectedMediaItems([]);
                        if (type.id !== "image" && type.id !== "video") setPreviewUrls([]);
                      }
                    }}
                    className={cn(
                      "flex flex-col items-center gap-1.5 sm:gap-2 p-2.5 sm:p-3 md:p-4 rounded-2xl sm:rounded-3xl border-2 transition-all duration-300 text-center relative",
                      isActive ? "bg-primary/5 border-primary shadow-sm" : "bg-white border-slate-100 hover:border-primary/30"
                    )}
                  >
                    <div
                      className={cn(
                        "w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-xl sm:rounded-2xl flex items-center justify-center transition-colors",
                        isActive ? "bg-primary text-white" : "bg-slate-50 text-slate-400 group-hover:bg-primary/10 group-hover:text-primary"
                      )}
                    >
                      <type.icon className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                    <div>
                      <h4 className={cn("font-black text-[10px] sm:text-xs", isActive ? "text-slate-900" : "text-slate-500")}>{type.title}</h4>
                      <p className="text-[8px] sm:text-[9px] font-bold text-slate-400 tracking-tight leading-tight">{type.sub}</p>
                    </div>
                    {isActive && (
                      <div className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 w-3 h-3 sm:w-4 sm:h-4 bg-primary rounded-full flex items-center justify-center">
                        <Check className="w-2 h-2 sm:w-2.5 sm:h-2.5 text-white" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          {/* AI Assistant */}
          <section className="space-y-4">
            <div className="bg-gradient-to-r from-primary to-primary/80 rounded-xl sm:rounded-2xl p-3 sm:p-4 md:p-6 shadow-lg">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0">
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xs sm:text-sm font-black text-white">AI Assistant</h3>
                    <p className="text-[10px] sm:text-xs text-white/80 font-medium">Generate complete posts with AI</p>
                  </div>
                </div>
                <Button
                  onClick={() => setShowGenerateIdeaModal(true)}
                  disabled={!canPost || loadingIdea}
                  className="bg-white text-primary hover:bg-white/90 font-black rounded-xl h-9 sm:h-10 px-4 sm:px-6 gap-2 shadow-lg text-xs sm:text-sm w-full sm:w-auto"
                >
                  {loadingIdea ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      Generate Idea
                    </>
                  )}
                </Button>
              </div>
            </div>
          </section>

          {/* Post Content / Caption */}
          <section className="space-y-4">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
              {postType === "text" ? "Post Content" : "Caption"}
            </h3>
            <div className="bg-white rounded-2xl sm:rounded-[2.5rem] p-3 sm:p-4 md:p-6 lg:p-8 shadow-2xl shadow-primary/5 border border-slate-100">
              <Textarea
                placeholder={postType === "text" ? "What do you want to share?" : "Add a caption for your post..."}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className={cn(
                  "text-sm sm:text-base md:text-lg border-none focus-visible:ring-0 p-2 sm:p-3 md:p-4 resize-none transition-all min-h-[120px] sm:min-h-[150px] md:min-h-[180px]"
                )}
              />
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 sm:gap-0 mt-4 sm:mt-6 pt-4 sm:pt-6 border-t border-slate-100">
                <span className="text-[9px] sm:text-[10px] font-black text-slate-300 tracking-widest uppercase">{content.length}/3000 characters</span>
                <Button
                  variant="ghost"
                  className="text-primary gap-1.5 font-bold rounded-xl h-8 sm:h-9 text-[10px] sm:text-xs px-3 sm:px-4 w-full sm:w-auto"
                  onClick={() => setShowAIModal(true)}
                  disabled={loadingEnhance || !content.trim() || !canPost}
                >
                  {loadingEnhance ? (
                    <>
                      <Loader2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 animate-spin" />
                      Enhancing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      AI Assist
                    </>
                  )}
                </Button>
              </div>
            </div>
          </section>

          {/* Media Upload */}
          {postType !== "text" && (
            <section className="space-y-4">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Media</h3>
              {(postType === "carousel" || postType === "image") && (
                <div className="bg-gradient-to-r from-primary to-primary/80 rounded-xl sm:rounded-2xl p-3 sm:p-4 shadow-lg">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0">
                    <div className="flex items-center gap-2 sm:gap-3">
                      <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                        <ImageIcon className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                      </div>
                      <div>
                        <h3 className="text-xs sm:text-sm font-black text-white">AI Image</h3>
                        <p className="text-[10px] sm:text-xs text-white/80 font-medium">Generate or edit images</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        onClick={() => setShowGenerateImageModal(true)}
                        disabled={!canPost || loadingContentToImage}
                        className="bg-white text-primary hover:bg-white/90 font-black rounded-xl h-9 sm:h-10 px-3 sm:px-4 gap-2 shadow-lg text-[10px] sm:text-xs"
                      >
                        {loadingContentToImage ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                        Generate Image
                      </Button>
                      {previewUrls[0] && selectedMediaId && (
                        <>
                          <Button
                            onClick={() => handleSelectImageForEdit(previewUrls[0])}
                            disabled={!canPost || loadingEditImage}
                            className="bg-white/20 text-white hover:bg-white/30 font-black rounded-xl h-9 sm:h-10 px-3 sm:px-4 gap-2 border border-white/30 text-[10px] sm:text-xs"
                          >
                            {loadingEditImage ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ImageIcon className="w-3.5 h-3.5" />}
                            Edit Image
                          </Button>
                          <Button
                            onClick={() => setShowImageToContentModal(true)}
                            disabled={!canPost || loadingImageToContent}
                            className="bg-white/20 text-white hover:bg-white/30 font-black rounded-xl h-9 sm:h-10 px-3 sm:px-4 gap-2 border border-white/30 text-[10px] sm:text-xs"
                          >
                            {loadingImageToContent ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Type className="w-3.5 h-3.5" />}
                            Image to Content
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              )}
              {postType === "video" && previewUrls[0] && selectedMediaId && (
                <div className="bg-gradient-to-r from-primary to-primary/80 rounded-xl sm:rounded-2xl p-3 sm:p-4 shadow-lg">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0">
                    <div className="flex items-center gap-2 sm:gap-3">
                      <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                        <VideoIcon className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                      </div>
                      <div>
                        <h3 className="text-xs sm:text-sm font-black text-white">AI Content</h3>
                        <p className="text-[10px] sm:text-xs text-white/80 font-medium">Generate content from video</p>
                      </div>
                    </div>
                    <Button
                      onClick={() => setShowVideoToContentModal(true)}
                      disabled={!canPost || loadingVideoToContent}
                      className="bg-white text-primary hover:bg-white/90 font-black rounded-xl h-9 sm:h-10 px-3 sm:px-4 gap-2 shadow-lg text-[10px] sm:text-xs w-full sm:w-auto"
                    >
                      {loadingVideoToContent ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                      Video to Content
                    </Button>
                  </div>
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <button
                  onClick={() => setShowStorageModal(true)}
                  className="flex items-center gap-3 sm:gap-4 h-28 sm:h-32 px-4 sm:px-6 rounded-xl sm:rounded-[2rem] border-2 border-dashed border-slate-200 bg-slate-50 text-slate-500 font-bold hover:border-primary/50 hover:bg-primary/5 transition-all"
                >
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-white flex items-center justify-center border border-slate-100 shadow-sm shrink-0">
                    <Database className="w-5 h-5 sm:w-6 sm:h-6 text-slate-400 group-hover:text-primary" />
                  </div>
                  <div className="text-left">
                    <p className="font-black text-slate-900 text-xs sm:text-sm">Storage</p>
                    <p className="text-[9px] sm:text-[10px] text-slate-400">Select from media</p>
                  </div>
                </button>
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="relative h-28 sm:h-32 rounded-xl sm:rounded-[2rem] border-2 border-dashed border-slate-200 bg-white flex items-center px-4 sm:px-6 gap-3 sm:gap-4 hover:border-primary transition-all overflow-hidden cursor-pointer"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    onChange={handleFileChange}
                    multiple={postType === "carousel"}
                    accept={postType === "video" ? "video/*" : "image/*"}
                  />
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary/5 rounded-xl sm:rounded-2xl flex items-center justify-center text-primary shrink-0">
                    <Upload className="w-5 h-5 sm:w-6 sm:h-6" />
                  </div>
                  <div className="text-left">
                    <p className="font-black text-slate-900 text-xs sm:text-sm">Click to upload</p>
                    <p className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-tight">
                      {postType === "video" ? "MP4 / WEBM" : "JPG, PNG, GIF"}
                    </p>
                  </div>
                </div>
              </div>
            </section>
          )}

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-50 border-2 border-red-200 rounded-xl p-2.5 sm:p-3 flex items-center gap-2"
            >
              <AlertCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-red-600 shrink-0" />
              <span className="text-xs sm:text-sm font-bold text-red-700">{error}</span>
            </motion.div>
          )}
          {showSuccess && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-green-50 border-2 border-green-200 rounded-xl p-2.5 sm:p-3 flex items-center gap-2"
            >
              <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-green-600 shrink-0" />
              <span className="text-xs sm:text-sm font-bold text-green-700">Post published successfully!</span>
              {lastPostUrl && (
                <a href={lastPostUrl} target="_blank" rel="noopener noreferrer" className="ml-auto text-[10px] sm:text-xs font-bold text-green-600 hover:underline">
                  View Post →
                </a>
              )}
            </motion.div>
          )}

          <div className="flex flex-col md:flex-row gap-4 sm:gap-6 items-end">
            <section className="w-full md:w-auto space-y-3 sm:space-y-4">
              <div className="flex flex-wrap items-center gap-4">
                <label className="flex items-center gap-2 text-sm">
                  <span className="text-slate-600">Visibility</span>
                  <select
                    value={visibility}
                    onChange={(e) => setVisibility(e.target.value as Visibility)}
                    className="rounded-lg border border-slate-200 px-2 py-1 text-sm"
                  >
                    <option value="PUBLIC">Public</option>
                    <option value="CONNECTIONS">Connections only</option>
                  </select>
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <span className="text-slate-600">Schedule (optional)</span>
                  <input
                    type="datetime-local"
                    value={scheduleDatetime}
                    onChange={(e) => setScheduleDatetime(e.target.value)}
                    className="rounded-lg border border-slate-200 px-2 py-1 text-sm"
                  />
                </label>
              </div>
              <Button
                className="w-full h-12 sm:h-14 rounded-xl sm:rounded-2xl text-sm sm:text-base font-black gap-2 sm:gap-3 shadow-xl shadow-primary/20 px-6 sm:px-10 disabled:opacity-50"
                onClick={handlePost}
                disabled={
                  posting ||
                  !canPost ||
                  (postType === "text" && !content.trim()) ||
                  (postType === "image" && !selectedMediaId) ||
                  (postType === "video" && !selectedMediaId) ||
                  (postType === "carousel" && selectedMediaIds.length < 2)
                }
              >
                {posting ? (
                  <>
                    <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
                    Posting...
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4 sm:w-5 sm:h-5" />
                    Post to LinkedIn
                  </>
                )}
              </Button>
            </section>
          </div>
        </div>

        {/* Preview */}
        <div className="w-full">
          <div className="xl:sticky xl:top-24 space-y-6">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 ml-1">Live Preview</h3>
            <div className="bg-white border border-slate-100 shadow-2xl overflow-hidden rounded-[2rem]">
              <div className="p-4 flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xs">
                  in
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-1">
                    <span className="font-black text-slate-900 text-sm">
                      {mode === "personal" ? "Your profile" : "Organization"}
                    </span>
                    <span className="text-slate-400 text-xs font-medium">• Just now</span>
                  </div>
                  <div className="flex items-center gap-1 text-slate-400">
                    {visibility === "PUBLIC" ? <Globe className="w-3 h-3" /> : <Users className="w-3 h-3" />}
                    <span className="text-[10px] font-bold uppercase tracking-wider">{visibility === "PUBLIC" ? "Public" : "Connections"}</span>
                  </div>
                </div>
              </div>
              <div className="px-4 pb-4">
                <p className={cn("text-slate-900 text-sm leading-relaxed break-words whitespace-pre-wrap min-h-[4rem]", content ? "" : "text-slate-300 italic")}>
                  {content || "Start typing to see preview..."}
                </p>
              </div>
              <AnimatePresence>
                {previewUrls.length > 0 ? (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative">
                    {postType === "video" ? (
                      <div className="bg-black aspect-video flex items-center justify-center relative">
                        <video src={previewUrls[0]} className="w-full h-full object-contain" controls />
                        <button
                          onClick={() => {
                            setPreviewUrls([]);
                            setSelectedMediaId(null);
                          }}
                          className="absolute top-4 right-4 w-8 h-8 bg-black/60 text-white rounded-full flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity z-10 hover:bg-red-500"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    ) : postType === "carousel" ? (
                      <div className={cn("grid gap-1 bg-slate-100 px-4", previewUrls.length === 1 ? "grid-cols-1" : "grid-cols-2")}>
                        {previewUrls.slice(0, 4).map((url, i) => (
                          <div key={i} className="aspect-square relative overflow-hidden group">
                            <img src={url} alt="" className="w-full h-full object-cover rounded-lg" />
                            <button
                              onClick={() => removeFile(i)}
                              className="absolute top-2 right-2 w-6 h-6 bg-black/60 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10 hover:bg-red-500"
                            >
                              <X className="w-4 h-4" />
                            </button>
                            {i === 3 && previewUrls.length > 4 && (
                              <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-white font-black text-2xl rounded-lg">+{previewUrls.length - 3}</div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="relative bg-slate-50 group aspect-video">
                        <img src={previewUrls[0]} alt="" className="w-full h-full object-cover" />
                        <button
                          onClick={() => {
                            setPreviewUrls([]);
                            setSelectedMediaId(null);
                          }}
                          className="absolute top-4 right-4 w-8 h-8 bg-black/60 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10 hover:bg-red-500"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    )}
                  </motion.div>
                ) : null}
              </AnimatePresence>
              <div className="px-2 py-1 border-t border-slate-50 flex items-center justify-between">
                {[{ icon: Type, label: "Like" }, { icon: ImageIcon, label: "Comment" }, { icon: SendIcon, label: "Send" }].map((btn, i) => (
                  <button key={i} className="flex flex-1 items-center justify-center gap-2 p-2 sm:p-3 text-slate-500 font-bold text-[9px] sm:text-[10px] hover:bg-slate-50 rounded-xl transition-colors">
                    <btn.icon className="w-3 h-3 sm:w-4 sm:h-4" />
                    <span className="hidden xs:inline">{btn.label}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="bg-primary/5 p-4 sm:p-6 rounded-xl sm:rounded-2xl border border-primary/10">
              <p className="text-[10px] sm:text-xs font-black text-primary flex items-center gap-2 mb-1.5 sm:mb-2">
                <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                Pro Tip
              </p>
              <p className="text-[10px] sm:text-xs text-slate-600 leading-relaxed font-medium">
                Posts with images get <span className="text-primary font-black">2x more engagement</span>. Use AI to match your professional voice!
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Storage Modal */}
      <AnimatePresence>
        {showStorageModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[200] flex items-center justify-center p-2 sm:p-4"
            onClick={() => setShowStorageModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl md:rounded-[2.5rem] p-4 md:p-6 lg:p-8 max-w-6xl w-full mx-2 md:mx-4 flex flex-col max-h-[90vh]"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4 md:mb-6">
                <div className="flex-1">
                  <h2 className="text-xl md:text-2xl font-black text-slate-900">Select from Storage</h2>
                  <p className="text-xs md:text-sm text-slate-500 font-bold mt-1">
                    {postType === "carousel" ? `Select multiple (${selectedMediaIds.length} selected)` : "Choose a media file"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {postType === "carousel" && selectedMediaIds.length > 0 && (
                    <Button onClick={() => setShowStorageModal(false)} className="h-9 md:h-10 px-3 md:px-4 rounded-xl bg-primary hover:bg-primary/90 font-black text-xs md:text-sm">
                      Done ({selectedMediaIds.length})
                    </Button>
                  )}
                  <button onClick={() => setShowStorageModal(false)} className="w-9 h-9 md:w-10 md:h-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center shrink-0">
                    <X className="w-4 h-4 md:w-5 md:h-5 text-slate-600" />
                  </button>
                </div>
              </div>
              {loadingStorage ? (
                <div className="flex items-center justify-center py-12 md:py-20">
                  <Loader2 className="w-6 h-6 md:w-8 md:h-8 animate-spin text-primary" />
                </div>
              ) : storageMedia.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 md:py-20 text-center px-4">
                  <Database className="w-12 h-12 md:w-16 md:h-16 text-slate-300 mb-3 md:mb-4" />
                  <p className="text-sm md:text-base text-slate-500 font-bold">No media in storage</p>
                  <p className="text-xs md:text-sm text-slate-400 mt-2">Upload from the Storage page first</p>
                </div>
              ) : (
                <div className="flex-1 overflow-y-auto -mx-4 md:-mx-6 px-4 md:px-6">
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 md:gap-3">
                    {storageMedia.map((media) => {
                      const isSelected = postType === "carousel" ? selectedMediaIds.includes(media.media_id) : selectedMediaId === media.media_id;
                      return (
                        <motion.div
                          key={media.media_id}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          onClick={() => handleSelectFromStorage(media)}
                          className={cn(
                            "relative aspect-square rounded-xl md:rounded-2xl overflow-hidden bg-slate-100 cursor-pointer group transition-all",
                            isSelected ? "border-2 md:border-4 border-primary" : "border border-transparent hover:border-primary"
                          )}
                        >
                          {media.media_type === "image" ? (
                            <img src={media.public_url} alt={media.filename ?? ""} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" />
                          ) : (
                            <video src={media.public_url} className="w-full h-full object-cover" muted playsInline />
                          )}
                          <div className="absolute bottom-0 left-0 right-0 p-2 md:p-3 bg-gradient-to-t from-black/80 to-transparent">
                            <p className="text-white text-[10px] md:text-xs font-bold truncate">{media.filename ?? "Media"}</p>
                          </div>
                          {isSelected && (
                            <div className="absolute top-1.5 left-1.5 md:top-2 md:left-2 w-6 h-6 md:w-8 md:h-8 bg-primary rounded-full flex items-center justify-center z-10">
                              <Check className="w-3.5 h-3.5 md:w-5 md:h-5 text-white" />
                            </div>
                          )}
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Generate Idea Modal */}
      <AnimatePresence>
        {showGenerateIdeaModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[200] flex items-center justify-center p-2 sm:p-4"
            onClick={() => !loadingIdea && setShowGenerateIdeaModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl sm:rounded-[2.5rem] p-4 sm:p-6 md:p-8 max-w-2xl w-full mx-2 sm:mx-4 max-h-[95vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-4 sm:mb-6">
                <div className="flex-1 min-w-0">
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
                    <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-primary shrink-0" />
                    Generate from Idea
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 font-bold mt-1">Create a complete post from your idea</p>
                </div>
                <button onClick={() => !loadingIdea && setShowGenerateIdeaModal(false)} disabled={loadingIdea} className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center disabled:opacity-50 shrink-0 ml-2">
                  <X className="w-4 h-4 sm:w-5 sm:h-5 text-slate-600" />
                </button>
              </div>
              <div className="space-y-4 sm:space-y-6">
                <div>
                  <label className="text-xs sm:text-sm font-black text-slate-900 mb-1.5 sm:mb-2 block">Post Idea *</label>
                  <Textarea
                    value={postIdea}
                    onChange={(e) => setPostIdea(e.target.value)}
                    placeholder="e.g., Share tips about LinkedIn marketing, announce a product launch..."
                    className="min-h-[100px] sm:min-h-[120px] text-sm sm:text-base border-2 border-slate-200 focus:ring-1 focus:ring-primary rounded-xl"
                    disabled={loadingIdea}
                  />
                </div>
                <div>
                  <label className="text-xs sm:text-sm font-black text-slate-900 mb-1.5 sm:mb-2 block">Additional Requirements (Optional)</label>
                  <Textarea
                    value={additionalRequirements}
                    onChange={(e) => setAdditionalRequirements(e.target.value)}
                    placeholder="e.g., Make it professional, add a CTA..."
                    className="min-h-[80px] text-sm sm:text-base border-2 border-slate-200 focus:ring-1 focus:ring-primary rounded-xl"
                    disabled={loadingIdea}
                  />
                </div>
                <div className="flex flex-col sm:flex-row items-center justify-end gap-2 sm:gap-3 pt-4 border-t border-slate-100">
                  <Button variant="ghost" onClick={() => { setShowGenerateIdeaModal(false); setPostIdea(""); setAdditionalRequirements(""); }} disabled={loadingIdea} className="h-11 sm:h-12 rounded-xl font-bold px-6 w-full sm:w-auto order-2 sm:order-1">
                    Close
                  </Button>
                  <Button onClick={handleGenerateFromIdea} disabled={loadingIdea || !postIdea.trim() || !canPost} className="h-11 sm:h-12 rounded-xl font-black gap-2 px-8 bg-primary hover:bg-primary/90 w-full sm:w-auto order-1 sm:order-2 shadow-lg shadow-primary/20">
                    {loadingIdea ? <><Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" /> Generating...</> : <><Sparkles className="w-4 h-4 sm:w-5 sm:h-5" /> Generate</>}
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Enhance (AI Assist) Modal */}
      <AnimatePresence>
        {showAIModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[200] flex items-center justify-center p-2 sm:p-4"
            onClick={() => !loadingEnhance && setShowAIModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl sm:rounded-[2.5rem] p-4 sm:p-6 md:p-8 max-w-2xl w-full mx-2 sm:mx-4 max-h-[95vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-4 sm:mb-6">
                <div className="flex-1 min-w-0">
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
                    <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-primary shrink-0" />
                    Enhance Content
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 font-bold mt-1">Improve your content with AI</p>
                </div>
                <button onClick={() => !loadingEnhance && setShowAIModal(false)} disabled={loadingEnhance} className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center disabled:opacity-50 shrink-0 ml-2">
                  <X className="w-4 h-4 sm:w-5 sm:h-5 text-slate-600" />
                </button>
              </div>
              <div className="space-y-4">
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
                  <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Current Content</p>
                  <p className={cn("text-sm text-slate-700 whitespace-pre-wrap", !expandedContent["enhance"] && content.length > 300 && "line-clamp-6")}>{content}</p>
                  {content.length > 300 && (
                    <button onClick={() => setExpandedContent((prev) => ({ ...prev, enhance: !prev["enhance"] }))} className="text-xs font-black text-primary mt-2 hover:underline">
                      {expandedContent["enhance"] ? "See less" : "See more"}
                    </button>
                  )}
                </div>
                <div>
                  <label className="text-sm font-black text-slate-900 mb-2 block">Enhancement instructions (Optional)</label>
                  <Textarea
                    value={aiInput}
                    onChange={(e) => setAiInput(e.target.value)}
                    placeholder="E.g., More engaging, add emojis, professional tone..."
                    className="min-h-[100px] text-base border-2 border-slate-200 focus:ring-1 focus:ring-primary rounded-xl"
                    disabled={loadingEnhance}
                  />
                </div>
                <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3 pt-4 border-t border-slate-100">
                  <Button onClick={handleEnhanceContent} disabled={loadingEnhance || !content.trim() || !canPost} className="w-full sm:flex-1 h-11 sm:h-12 rounded-xl font-black gap-2 bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20">
                    {loadingEnhance ? <><Loader2 className="w-5 h-5 animate-spin" /> Enhancing...</> : <><Sparkles className="w-5 h-5" /> Enhance Content</>}
                  </Button>
                  <Button variant="ghost" onClick={() => { setShowAIModal(false); setAiInput(""); }} disabled={loadingEnhance} className="w-full sm:w-auto h-11 sm:h-12 rounded-xl font-bold px-6">
                    Cancel
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Generate Image Modal */}
      <AnimatePresence>
        {showGenerateImageModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[200] flex items-center justify-center p-2 sm:p-4"
            onClick={() => !loadingContentToImage && setShowGenerateImageModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl sm:rounded-[2.5rem] p-4 sm:p-6 max-w-lg w-full mx-2 sm:mx-4 max-h-[95vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex-1 min-w-0">
                  <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 sm:w-5 sm:h-5 text-primary shrink-0" />
                    Generate Image
                  </h2>
                  <p className="text-[10px] sm:text-xs text-slate-500 font-bold mt-0.5 sm:mt-1">Create an image from your content</p>
                </div>
                <button onClick={() => !loadingContentToImage && setShowGenerateImageModal(false)} disabled={loadingContentToImage} className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center disabled:opacity-50 shrink-0 ml-2">
                  <X className="w-4 h-4 sm:w-5 sm:h-5 text-slate-600" />
                </button>
              </div>
              <div className="space-y-5">
                {content.trim() && (
                  <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
                    <div className="flex items-center gap-3 mb-3">
                      <input type="checkbox" id="useExistingContent" checked={useExistingContent} onChange={(e) => setUseExistingContent(e.target.checked)} className="w-4 h-4 rounded border-slate-300 text-primary focus:ring-primary" disabled={loadingContentToImage} />
                      <label htmlFor="useExistingContent" className="text-sm font-black text-slate-900 cursor-pointer">Use content from textarea</label>
                    </div>
                    {useExistingContent && <p className={cn("text-sm text-slate-700 whitespace-pre-wrap", !expandedContent["generateImage"] && content.length > 300 && "line-clamp-6")}>{content}</p>}
                  </div>
                )}
                {!useExistingContent && (
                  <div>
                    <label className="text-sm font-black text-slate-900 mb-2 block">Content for image *</label>
                    <Textarea value={imageContent} onChange={(e) => setImageContent(e.target.value)} placeholder="Describe what you want the image to show..." className="min-h-[100px] text-base border-2 border-slate-200 focus:ring-1 focus:ring-primary rounded-xl" disabled={loadingContentToImage} />
                  </div>
                )}
                <div>
                  <label className="text-sm font-black text-slate-900 mb-2 block">Additional requirements (Optional)</label>
                  <Textarea value={imageRequirements} onChange={(e) => setImageRequirements(e.target.value)} placeholder="Style, mood, elements..." className="min-h-[80px] text-base border-2 border-slate-200 focus:ring-1 focus:ring-primary rounded-xl" disabled={loadingContentToImage} />
                </div>
                <div className="flex flex-col sm:flex-row items-center justify-end gap-2 sm:gap-3 pt-4 border-t border-slate-100">
                  <Button variant="ghost" onClick={() => { setShowGenerateImageModal(false); setImageContent(""); setImageRequirements(""); setUseExistingContent(true); }} disabled={loadingContentToImage} className="h-11 rounded-xl font-bold px-5 w-full sm:w-auto order-2 sm:order-1">Close</Button>
                  <Button onClick={handleGenerateImage} disabled={loadingContentToImage || (useExistingContent && !content.trim()) || (!useExistingContent && !imageContent.trim()) || !canPost} className="h-11 rounded-xl font-black gap-2 px-8 bg-primary hover:bg-primary/90 w-full sm:w-auto order-1 sm:order-2 shadow-lg shadow-primary/20">
                    {loadingContentToImage ? <><Loader2 className="w-5 h-5 animate-spin" /> Generating...</> : <><Sparkles className="w-5 h-5" /> Generate</>}
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Image Modal */}
      <AnimatePresence>
        {showEditImageModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[200] flex items-center justify-center p-2 sm:p-4"
            onClick={() => !loadingEditImage && !lastEditedImage && setShowEditImageModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl sm:rounded-[2.5rem] p-4 sm:p-6 md:p-8 max-w-4xl w-full mx-2 sm:mx-4 max-h-[95vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-4 sm:mb-6">
                <div className="flex-1 min-w-0">
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
                    <ImageIcon className="w-5 h-5 sm:w-6 sm:h-6 text-primary shrink-0" />
                    Edit Image
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 font-bold mt-0.5 sm:mt-1">{lastEditedImage ? "Choose old or new image" : "Edit image with AI"}</p>
                </div>
                <button onClick={() => { if (!loadingEditImage) { setShowEditImageModal(false); setEditImageRequirements(""); setSelectedImageForEdit(null); setLastEditedImage(null); } }} disabled={loadingEditImage} className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center disabled:opacity-50 shrink-0 ml-2">
                  <X className="w-4 h-4 sm:w-5 sm:h-5 text-slate-600" />
                </button>
              </div>
              {lastEditedImage ? (
                <div className="space-y-4 sm:space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                    <div className="space-y-2">
                      <h3 className="text-xs sm:text-sm font-black text-slate-900">Original</h3>
                      <div className="relative aspect-square rounded-xl overflow-hidden border-2 border-slate-200">
                        <img src={lastEditedImage.old_image_url} alt="Original" className="w-full h-full object-cover" />
                      </div>
                      <Button onClick={() => handleChooseEditedImage(false)} variant="outline" className="w-full rounded-xl font-bold h-10 sm:h-12">Keep Original</Button>
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-xs sm:text-sm font-black text-slate-900">Edited</h3>
                      <div className="relative aspect-square rounded-xl overflow-hidden border-2 border-primary">
                        <img src={lastEditedImage.new_image_url} alt="Edited" className="w-full h-full object-cover" />
                      </div>
                      <Button onClick={() => handleChooseEditedImage(true)} className="w-full rounded-xl font-black bg-primary hover:bg-primary/90 h-10 sm:h-12">Use Edited</Button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 sm:space-y-6">
                  {selectedImageForEdit && (
                    <div className="bg-slate-50 rounded-xl sm:rounded-2xl p-3 sm:p-4 border border-slate-200">
                      <p className="text-[10px] sm:text-xs font-black text-slate-400 uppercase tracking-widest mb-1.5 sm:mb-2">Current image</p>
                      <div className="relative aspect-video rounded-lg overflow-hidden">
                        <img src={selectedImageForEdit} alt="Current" className="w-full h-full object-cover" />
                      </div>
                    </div>
                  )}
                  <div>
                    <label className="text-xs sm:text-sm font-black text-slate-900 mb-1.5 sm:mb-2 block">Edit requirements *</label>
                    <Textarea value={editImageRequirements} onChange={(e) => setEditImageRequirements(e.target.value)} placeholder="E.g., Change colors, add text, make it minimalist..." className="min-h-[100px] text-sm sm:text-base border-2 border-slate-200 focus:ring-1 focus:ring-primary rounded-xl" disabled={loadingEditImage} />
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-end gap-2 sm:gap-3 pt-4 border-t border-slate-100">
                    <Button variant="ghost" onClick={() => { setShowEditImageModal(false); setEditImageRequirements(""); setSelectedImageForEdit(null); }} disabled={loadingEditImage} className="h-10 sm:h-12 rounded-xl font-bold px-4 sm:px-6 w-full sm:w-auto order-2">Cancel</Button>
                    <Button onClick={handleEditImageSubmit} disabled={loadingEditImage || !editImageRequirements.trim() || !selectedImageForEdit || !canPost} className="h-10 sm:h-12 rounded-xl font-black gap-2 px-4 sm:px-6 bg-primary hover:bg-primary/90 w-full sm:w-auto order-1">
                      {loadingEditImage ? <><Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" /> Editing...</> : <><Sparkles className="w-4 h-4 sm:w-5 sm:h-5" /> Edit Image</>}
                    </Button>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Image to Content Modal */}
      <AnimatePresence>
        {showImageToContentModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[200] flex items-center justify-center p-2 sm:p-4"
            onClick={() => !loadingImageToContent && setShowImageToContentModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl sm:rounded-[2.5rem] p-4 sm:p-6 md:p-8 max-w-2xl w-full mx-2 sm:mx-4 max-h-[95vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-4 sm:mb-6">
                <div className="flex-1 min-w-0">
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
                    <ImageIcon className="w-5 h-5 sm:w-6 sm:h-6 text-primary shrink-0" />
                    Generate content from image
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 font-bold mt-1">Create post content from your image</p>
                </div>
                <button onClick={() => !loadingImageToContent && setShowImageToContentModal(false)} disabled={loadingImageToContent} className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center disabled:opacity-50 shrink-0 ml-2">
                  <X className="w-4 h-4 sm:w-5 sm:h-5 text-slate-600" />
                </button>
              </div>
              {previewUrls[0] && (
                <div className="bg-slate-50 rounded-xl sm:rounded-2xl p-3 sm:p-4 border border-slate-200 mb-4">
                  <p className="text-[10px] sm:text-xs font-black text-slate-400 uppercase tracking-widest mb-1.5 sm:mb-2">Selected image</p>
                  <div className="relative aspect-video rounded-lg overflow-hidden">
                    <img src={previewUrls[0]} alt="Selected" className="w-full h-full object-cover" />
                  </div>
                </div>
              )}
              <div className="flex flex-col sm:flex-row items-center justify-end gap-2 sm:gap-3 pt-4 border-t border-slate-100">
                <Button variant="ghost" onClick={() => setShowImageToContentModal(false)} disabled={loadingImageToContent} className="h-11 sm:h-12 rounded-xl font-bold px-6 w-full sm:w-auto order-2 sm:order-1">Cancel</Button>
                <Button onClick={handleGenerateContentFromImage} disabled={loadingImageToContent || !selectedMediaId || !canPost} className="h-11 sm:h-12 rounded-xl font-black gap-2 px-8 bg-primary hover:bg-primary/90 w-full sm:w-auto order-1 sm:order-2 shadow-lg shadow-primary/20">
                  {loadingImageToContent ? <><Loader2 className="w-5 h-5 animate-spin" /> Generating...</> : <><Sparkles className="w-5 h-5" /> Generate content</>}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Video to Content Modal */}
      <AnimatePresence>
        {showVideoToContentModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[200] flex items-center justify-center p-2 sm:p-4"
            onClick={() => !loadingVideoToContent && setShowVideoToContentModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl sm:rounded-[2.5rem] p-4 sm:p-6 md:p-8 max-w-2xl w-full mx-2 sm:mx-4 max-h-[95vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-4 sm:mb-6">
                <div className="flex-1 min-w-0">
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
                    <VideoIcon className="w-5 h-5 sm:w-6 sm:h-6 text-primary shrink-0" />
                    Generate content from video
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 font-bold mt-1">Create post content from your video</p>
                </div>
                <button onClick={() => !loadingVideoToContent && setShowVideoToContentModal(false)} disabled={loadingVideoToContent} className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center disabled:opacity-50 shrink-0 ml-2">
                  <X className="w-4 h-4 sm:w-5 sm:h-5 text-slate-600" />
                </button>
              </div>
              {previewUrls[0] && (
                <div className="bg-slate-50 rounded-xl sm:rounded-2xl p-3 sm:p-4 border border-slate-200 mb-4">
                  <p className="text-[10px] sm:text-xs font-black text-slate-400 uppercase tracking-widest mb-1.5 sm:mb-2">Selected video</p>
                  <div className="relative aspect-video rounded-lg overflow-hidden bg-black">
                    <video src={previewUrls[0]} className="w-full h-full object-contain" controls playsInline />
                  </div>
                </div>
              )}
              <div className="flex flex-col sm:flex-row items-center justify-end gap-2 sm:gap-3 pt-4 border-t border-slate-100">
                <Button variant="ghost" onClick={() => setShowVideoToContentModal(false)} disabled={loadingVideoToContent} className="h-11 sm:h-12 rounded-xl font-bold px-6 w-full sm:w-auto order-2 sm:order-1">Cancel</Button>
                <Button onClick={handleGenerateContentFromVideo} disabled={loadingVideoToContent || !selectedMediaId || !canPost} className="h-11 sm:h-12 rounded-xl font-black gap-2 px-8 bg-primary hover:bg-primary/90 w-full sm:w-auto order-1 sm:order-2 shadow-lg shadow-primary/20">
                  {loadingVideoToContent ? <><Loader2 className="w-5 h-5 animate-spin" /> Generating...</> : <><Sparkles className="w-5 h-5" /> Generate content</>}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Posting Modal */}
      <AnimatePresence mode="wait">
        {showPostingModal && (
          <motion.div
            key={postingSuccess ? "success" : "loading"}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[250] flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl sm:rounded-[2.5rem] p-6 sm:p-8 max-w-md w-full mx-2 sm:mx-4 text-center"
            >
              <div className="flex flex-col items-center gap-3 sm:gap-4">
                {postingSuccess ? (
                  <>
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-12 h-12 sm:w-16 sm:h-16 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle2 className="w-6 h-6 sm:w-8 sm:h-8 text-green-600" />
                    </motion.div>
                    <div>
                      <h3 className="text-lg sm:text-xl font-black text-slate-900 mb-1.5 sm:mb-2">Post created successfully!</h3>
                      <p className="text-xs sm:text-sm text-slate-500 font-bold">Your post has been published to LinkedIn.</p>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="w-12 h-12 sm:w-16 sm:h-16 bg-primary/10 rounded-full flex items-center justify-center">
                      <Loader2 className="w-6 h-6 sm:w-8 sm:h-8 text-primary animate-spin" />
                    </div>
                    <div>
                      <h3 className="text-lg sm:text-xl font-black text-slate-900 mb-1.5 sm:mb-2">Creating your post</h3>
                      <p className="text-xs sm:text-sm text-slate-500 font-bold">Publishing to LinkedIn...</p>
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function CreatePostPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>}>
      <PostPageContent />
    </Suspense>
  );
}

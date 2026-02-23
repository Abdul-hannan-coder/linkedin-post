"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import {
  fetchLinkedInMedia,
  uploadLinkedInMedia,
  bulkDeleteLinkedInMedia,
} from "@/lib/hooks/linkedin/media/api";
import type { MediaItem } from "@/lib/hooks/linkedin/media/types";
import Image from "next/image";
import { HardDrive, RefreshCw, Upload, Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";

function formatFileSize(bytes: number | null | undefined): string {
  if (bytes == null) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function StoragePage() {
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [bulkDeleting, setBulkDeleting] = useState(false);
  const [filter, setFilter] = useState<"all" | "image" | "video">("all");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const initialFetchDone = useRef(false);

  const loadMedia = useCallback(async (forceRefresh = false) => {
    if (forceRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const res = await fetchLinkedInMedia({
        media_type: filter === "all" ? undefined : filter,
        limit: 100,
        offset: 0,
        forceRefresh: false,
      });
      setMedia(res.media ?? []);
      setTotal(res.total ?? 0);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load media");
      setMedia([]);
      setTotal(0);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [filter]);

  useEffect(() => {
    if (initialFetchDone.current) return;
    initialFetchDone.current = true;
    loadMedia(false);
  }, [loadMedia]);

  useEffect(() => {
    if (!initialFetchDone.current) return;
    loadMedia(false);
  }, [filter, loadMedia]);

  const handleRefresh = () => loadMedia(true);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;
    setUploading(true);
    setError(null);
    try {
      const form = new FormData();
      if (files.length === 1) {
        const file = files[0];
        const isVideo = file.type.startsWith("video/");
        form.append("media_type", isVideo ? "video" : "image");
        form.append("media", file);
      } else {
        form.append("media_type", "images");
        for (let i = 0; i < files.length; i++) {
          form.append("images", files[i]);
        }
      }
      await uploadLinkedInMedia(form);
      await loadMedia(true);
      setSelectedIds(new Set());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.size === 0) return;
    if (!confirm(`Delete ${selectedIds.size} item(s)?`)) return;
    setBulkDeleting(true);
    setError(null);
    try {
      const res = await bulkDeleteLinkedInMedia(Array.from(selectedIds));
      if (res.deleted_count > 0) {
        setSelectedIds(new Set());
        await loadMedia(true);
      }
      if (res.failed_count > 0) {
        setError(`Deleted ${res.deleted_count}, ${res.failed_count} failed.`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setBulkDeleting(false);
    }
  };

  const toggleSelect = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  return (
    <div className="p-6 md:p-10 xl:p-12 2xl:p-16 min-h-full">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-black text-slate-900">Storage</h1>
          <div className="flex gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*"
              multiple
              className="hidden"
              onChange={handleUpload}
            />
            <Button
              variant="outline"
              className="gap-2"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
            >
              {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              Upload
            </Button>
            <Button variant="outline" className="gap-2" onClick={handleRefresh} disabled={refreshing}>
              <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
              Refresh
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-sm font-medium text-slate-600">Filter:</span>
          <select
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value as "all" | "image" | "video");
              setSelectedIds(new Set());
            }}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white"
          >
            <option value="all">All</option>
            <option value="image">Images</option>
            <option value="video">Videos</option>
          </select>
        </div>

        {selectedIds.size > 0 && (
          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-4">
            <span className="text-sm font-medium text-slate-700">
              {selectedIds.size} selected
            </span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setSelectedIds(new Set())}>
                Clear
              </Button>
              <Button
                variant="destructive"
                size="sm"
                className="gap-2"
                onClick={handleBulkDelete}
                disabled={bulkDeleting}
              >
                {bulkDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                Delete
              </Button>
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-800 text-sm">
            {error}
          </div>
        )}

        {(loading && media.length === 0) ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="aspect-square rounded-xl" />
            ))}
          </div>
        ) : media.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <HardDrive className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-600 font-medium">No media</p>
              <p className="text-slate-500 text-sm mt-1">
                Upload images or videos to use in posts.
              </p>
              <Button
                className="mt-4"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
              >
                Upload
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            <p className="text-sm text-slate-600">
              {media.length} of {total} items
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {media.map((item) => (
                <Card key={item.media_id} className="overflow-hidden group">
                  <div className="relative aspect-square bg-slate-100">
                    <input
                      type="checkbox"
                      checked={selectedIds.has(item.media_id)}
                      onChange={() => toggleSelect(item.media_id)}
                      className="absolute top-2 left-2 z-10 rounded border-slate-300"
                    />
                    {item.media_type === "video" ? (
                      <video
                        src={item.public_url}
                        className="w-full h-full object-cover"
                        muted
                        playsInline
                        preload="metadata"
                      />
                    ) : (
                      <Image
                        src={item.public_url}
                        alt={item.filename ?? "Media"}
                        fill
                        sizes="(max-width: 768px) 50vw, 25vw"
                        className="object-cover"
                        unoptimized
                      />
                    )}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                      <Link
                        href={`/post?media_id=${item.media_id}`}
                        className="opacity-0 group-hover:opacity-100 transition-opacity text-white text-sm font-medium bg-primary px-3 py-2 rounded-lg"
                      >
                        Use in post
                      </Link>
                    </div>
                  </div>
                  <CardContent className="p-2">
                    <p className="text-xs text-slate-500 truncate" title={item.filename ?? undefined}>
                      {item.filename ?? item.media_id}
                    </p>
                    <p className="text-xs text-slate-400">{formatFileSize(item.file_size)}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

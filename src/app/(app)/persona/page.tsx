"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Sparkles,
  RefreshCw,
  Trash2,
  Users,
  Type,
  Tag,
  Layout,
  ChevronDown,
  ChevronUp,
  Pencil,
  Loader2,
  User,
  Building2,
  AlertCircle,
} from "lucide-react";
import { useLinkedInContext } from "@/lib/hooks/linkedin/context/LinkedInContext";
import {
  fetchPersonalPersona,
  fetchOrganizationPersona,
  buildPersonalPersona,
  buildOrganizationPersona,
  deletePersonalPersona,
  deleteOrganizationPersona,
} from "@/lib/hooks/linkedin/persona/api";
import type { PersonaDataResponse } from "@/lib/hooks/linkedin/persona/types";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

type SectionKey = "writing_style" | "topics_keywords" | "content_patterns" | "audience";

function arrToStr(a: string[] | unknown[] | undefined): string {
  if (!Array.isArray(a)) return "";
  return a.filter((x) => x != null && String(x).trim() !== "").map(String).join(", ");
}
function strToArr(s: string): string[] {
  return s
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
}

/** Format object key for display (e.g. "energy_level" -> "Energy level") */
function labelize(key: string): string {
  return key
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

/** Render a persona section object as a table (key | value; arrays as comma-separated or list). */
function PersonaTable({ data }: { data: Record<string, unknown> }) {
  const rows = Object.entries(data).filter(([, v]) => v !== undefined && v !== null && v !== "");
  if (rows.length === 0) return null;
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-100">
      <table className="w-full text-sm text-slate-700">
        <tbody>
          {rows.map(([key, value]) => {
            const label = labelize(key);
            if (Array.isArray(value)) {
              const list = value.filter((x) => x != null && String(x).trim() !== "");
              if (list.length === 0) return null;
              return (
                <tr key={key} className="border-b border-slate-100 last:border-0">
                  <td className="py-2.5 pr-4 pl-3 font-semibold text-slate-500 align-top w-40 shrink-0">
                    {label}
                  </td>
                  <td className="py-2.5 pl-0 pr-3">
                    <ul className="list-disc list-inside space-y-0.5">
                      {list.map((item, i) => (
                        <li key={i}>{String(item)}</li>
                      ))}
                    </ul>
                  </td>
                </tr>
              );
            }
            if (typeof value === "object" && value !== null) return null;
            return (
              <tr key={key} className="border-b border-slate-100 last:border-0">
                <td className="py-2.5 pr-4 pl-3 font-semibold text-slate-500 align-top w-40 shrink-0">
                  {label}
                </td>
                <td className="py-2.5 pl-0 pr-3">{String(value)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function FormField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="text-slate-600 text-sm font-medium">{label}</span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-800 text-sm bg-white"
      />
    </label>
  );
}

function PersonaSectionForm({
  sectionKey,
  value,
  onChange,
}: {
  sectionKey: SectionKey;
  value: Record<string, unknown>;
  onChange: (v: Record<string, unknown>) => void;
}) {
  const d = value;

  if (sectionKey === "writing_style") {
    return (
      <div className="space-y-3">
        <FormField
          label="Tone"
          value={(d.tone as string) ?? ""}
          onChange={(tone) => onChange({ ...d, tone: tone || undefined })}
        />
        <FormField
          label="Formality"
          value={(d.formality as string) ?? ""}
          onChange={(formality) => onChange({ ...d, formality: formality || undefined })}
        />
        <FormField
          label="Energy level"
          value={(d.energy_level as string) ?? ""}
          onChange={(energy_level) => onChange({ ...d, energy_level: energy_level || undefined })}
        />
        <FormField
          label="Characteristics (comma-separated)"
          value={arrToStr(d.characteristics as string[])}
          onChange={(s) => onChange({ ...d, characteristics: strToArr(s) })}
          placeholder="e.g. emojis, hashtags, calls-to-action"
        />
      </div>
    );
  }

  if (sectionKey === "topics_keywords") {
    return (
      <div className="space-y-3">
        <FormField
          label="Niche"
          value={(d.niche as string) ?? ""}
          onChange={(niche) => onChange({ ...d, niche: niche || undefined })}
        />
        <FormField
          label="Main topics (comma-separated)"
          value={arrToStr(d.main_topics as string[])}
          onChange={(s) => onChange({ ...d, main_topics: strToArr(s) })}
        />
        <FormField
          label="Primary keywords (comma-separated)"
          value={arrToStr(d.primary_keywords as string[])}
          onChange={(s) => onChange({ ...d, primary_keywords: strToArr(s) })}
        />
      </div>
    );
  }

  if (sectionKey === "content_patterns") {
    return (
      <div className="space-y-3">
        <FormField
          label="Title formats (comma-separated)"
          value={arrToStr(d.title_formats as string[])}
          onChange={(s) => onChange({ ...d, title_formats: strToArr(s) })}
        />
        <FormField
          label="Power words (comma-separated)"
          value={arrToStr(d.power_words as string[])}
          onChange={(s) => onChange({ ...d, power_words: strToArr(s) })}
        />
        <FormField
          label="Hooks used (comma-separated)"
          value={arrToStr(d.hooks_used as string[])}
          onChange={(s) => onChange({ ...d, hooks_used: strToArr(s) })}
        />
        <FormField
          label="Content types (comma-separated)"
          value={arrToStr(d.content_types as string[])}
          onChange={(s) => onChange({ ...d, content_types: strToArr(s) })}
        />
      </div>
    );
  }

  if (sectionKey === "audience") {
    return (
      <div className="space-y-3">
        <FormField
          label="Target audience"
          value={(d.target_audience as string) ?? ""}
          onChange={(target_audience) => onChange({ ...d, target_audience: target_audience || undefined })}
        />
        <FormField
          label="Audience demographics (comma-separated)"
          value={arrToStr(d.audience_demographics as string[])}
          onChange={(s) => onChange({ ...d, audience_demographics: strToArr(s) })}
        />
        <FormField
          label="Audience interests (comma-separated)"
          value={arrToStr(d.audience_interests as string[])}
          onChange={(s) => onChange({ ...d, audience_interests: strToArr(s) })}
        />
      </div>
    );
  }

  return null;
}

function Section({
  title,
  icon: Icon,
  expanded,
  onToggle,
  children,
  canEdit,
  onEditClick,
  isEditing,
  editValue,
  onEditChange,
  onApply,
  onCancel,
  saving,
  sectionKey,
}: {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  expanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
  canEdit?: boolean;
  onEditClick?: () => void;
  isEditing?: boolean;
  editValue?: string;
  onEditChange?: (value: string) => void;
  onApply?: () => void;
  onCancel?: () => void;
  saving?: boolean;
  sectionKey?: SectionKey;
}) {
  let parsedValue: Record<string, unknown> = {};
  if (sectionKey && editValue) {
    try {
      const p = JSON.parse(editValue) as Record<string, unknown>;
      if (p && typeof p === "object") parsedValue = p;
    } catch {
      // keep {}
    }
  }

  return (
    <div className="rounded-2xl border border-slate-100 bg-white overflow-hidden shadow-sm">
      <div
        role="button"
        tabIndex={0}
        onClick={onToggle}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onToggle()}
        className="w-full p-4 xl:p-5 flex items-center justify-between gap-4 text-left hover:bg-slate-50/50 transition-colors cursor-pointer"
      >
        <h2 className="text-lg xl:text-xl font-black text-slate-900 flex items-center gap-2">
          <Icon className="w-5 h-5 xl:w-6 xl:h-6 text-primary" />
          {title}
        </h2>
        <div className="flex items-center gap-2 shrink-0">
          {canEdit && !isEditing && onEditClick && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onEditClick();
              }}
              className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition-colors"
              aria-label="Edit section"
            >
              <Pencil className="w-4 h-4" />
            </button>
          )}
          {expanded ? (
            <ChevronUp className="w-5 h-5 text-slate-500 shrink-0" />
          ) : (
            <ChevronDown className="w-5 h-5 text-slate-500 shrink-0" />
          )}
        </div>
      </div>
      {expanded && (
        <div className="px-4 xl:px-5 pb-4 xl:pb-5 pt-0">
          {isEditing ? (
            <div className="space-y-4">
              {sectionKey ? (
                <PersonaSectionForm
                  sectionKey={sectionKey}
                  value={parsedValue}
                  onChange={(obj) => onEditChange?.(JSON.stringify(obj, null, 2))}
                />
              ) : (
                <textarea
                  value={editValue ?? ""}
                  onChange={(e) => onEditChange?.(e.target.value)}
                  className="w-full min-h-[160px] rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm text-slate-800 bg-white"
                  spellCheck={false}
                />
              )}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={onApply}
                  disabled={saving}
                  className="px-4 py-2.5 rounded-xl bg-primary text-white font-bold text-sm hover:opacity-90 disabled:opacity-50"
                >
                  {saving ? "Saving…" : "Save"}
                </button>
                <button
                  type="button"
                  onClick={onCancel}
                  disabled={saving}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 font-bold text-sm hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            children
          )}
        </div>
      )}
    </div>
  );
}

export default function PersonaPage() {
  const { mode, selectedOrganizationId, selectedOrganization, isLoading } = useLinkedInContext();
  const [persona, setPersona] = useState<PersonaDataResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [building, setBuilding] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [maxPosts, setMaxPosts] = useState(50);
  const [editingSection, setEditingSection] = useState<SectionKey | null>(null);
  const [sectionEditJson, setSectionEditJson] = useState("");
  const [deletePersonaTarget, setDeletePersonaTarget] = useState<"personal" | "organization" | null>(null);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    writing_style: true,
    topics_keywords: true,
    content_patterns: true,
    audience: true,
  });
  const initialFetchDone = useRef(false);

  const loadPersona = useCallback(
    async (forceRefresh = false) => {
      if (forceRefresh) setRefreshing(true);
      else setLoading(true);
      setError(null);
      try {
        if (mode === "personal") {
          const res = await fetchPersonalPersona({ forceRefresh: false });
          setPersona(res?.success && res?.data ? res : null);
        } else if (selectedOrganizationId) {
          const res = await fetchOrganizationPersona(selectedOrganizationId, { forceRefresh: false });
          setPersona(res?.success && res?.data ? res : null);
        } else {
          setPersona(null);
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load persona");
        setPersona(null);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [mode, selectedOrganizationId]
  );

  useEffect(() => {
    if (!initialFetchDone.current) {
      initialFetchDone.current = true;
      if (mode === "personal" || selectedOrganizationId) loadPersona(false);
      else setLoading(false);
    }
  }, [loadPersona, mode, selectedOrganizationId]);

  useEffect(() => {
    if (!initialFetchDone.current) return;
    if (mode === "personal" || selectedOrganizationId) loadPersona(false);
    else {
      setPersona(null);
      setLoading(false);
    }
  }, [mode, selectedOrganizationId, loadPersona]);

  const handleRefresh = () => loadPersona(true);

  const handleBuild = async () => {
    setBuilding(true);
    setError(null);
    try {
      if (mode === "personal") {
        const res = await buildPersonalPersona({ max_posts: maxPosts });
        if (res?.success && res?.data) setPersona({ ...res, data: res.data } as PersonaDataResponse);
        else setError(res?.message ?? (res as { error?: string })?.error ?? "Build failed");
      } else if (selectedOrganizationId) {
        const res = await buildOrganizationPersona(selectedOrganizationId, { max_posts: maxPosts });
        if (res?.success && res?.data) setPersona({ ...res, data: res.data } as PersonaDataResponse);
        else setError(res?.message ?? (res as { error?: string })?.error ?? "Build failed");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Build failed");
    } finally {
      setBuilding(false);
    }
  };

  const handleRegenerate = async () => {
    setRegenerating(true);
    setError(null);
    try {
      await handleBuild();
    } finally {
      setRegenerating(false);
    }
  };

  const openDeletePersonalModal = () => setDeletePersonaTarget("personal");
  const openDeleteOrganizationModal = () => setDeletePersonaTarget("organization");
  const closeDeletePersonaModal = () => setDeletePersonaTarget(null);

  const confirmDeletePersona = async () => {
    if (!deletePersonaTarget) return;
    if (deletePersonaTarget === "organization" && !selectedOrganizationId) return;
    setDeleting(true);
    setError(null);
    try {
      if (deletePersonaTarget === "personal") {
        await deletePersonalPersona();
        setPersona(null);
      } else {
        await deleteOrganizationPersona(selectedOrganizationId!);
        setPersona(null);
      }
      closeDeletePersonaModal();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed");
    } finally {
      setDeleting(false);
    }
  };

  const handleStartEditSection = (key: SectionKey) => {
    const data = persona?.data;
    const value = data?.[key];
    setSectionEditJson(value != null ? JSON.stringify(value, null, 2) : "{}");
    setEditingSection(key);
    setExpandedSections((prev) => ({ ...prev, [key]: true }));
  };

  const handleApplySectionEdit = () => {
    if (!editingSection || !persona?.data) return;
    setError(null);
    try {
      const parsed = JSON.parse(sectionEditJson) as Record<string, unknown>;
      setPersona({
        ...persona,
        data: { ...persona.data, [editingSection]: parsed },
      });
      setEditingSection(null);
    } catch {
      setError("Invalid JSON");
    }
  };

  const handleCancelSectionEdit = () => {
    setEditingSection(null);
  };

  const toggleSection = (key: string) => {
    setExpandedSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const hasPersona = persona?.success && persona?.data;
  const personaData = persona?.data;
  const isPersonal = mode === "personal";

  if (mode === "organization" && !selectedOrganizationId) {
    return (
      <div className="p-6 md:p-10 xl:p-12 2xl:p-16 min-h-full">
        <div className="max-w-4xl xl:max-w-5xl 2xl:max-w-6xl mx-auto">
          <div className="rounded-2xl border border-yellow-100 bg-yellow-50 p-6 flex items-start gap-4">
            <AlertCircle className="w-6 h-6 text-yellow-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-yellow-900 mb-1">Organization Required</h3>
              <p className="text-yellow-800 text-sm">
                Please select an organization from the dropdown in the header to manage persona.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (loading && !persona && (mode === "personal" || selectedOrganizationId)) {
    return (
      <div className="p-6 md:p-10 xl:p-12 2xl:p-16 min-h-full">
        <div className="max-w-4xl xl:max-w-5xl 2xl:max-w-6xl mx-auto space-y-6">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <Skeleton className="h-9 xl:h-10 w-48 rounded-lg" />
            <div className="flex gap-2">
              <Skeleton className="h-10 w-32 rounded-lg" />
              <Skeleton className="h-10 w-28 rounded-lg" />
            </div>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-white p-6 space-y-4">
            <Skeleton className="h-6 w-full rounded-md" />
            <Skeleton className="h-4 w-4/5 rounded-md" />
            <Skeleton className="h-4 w-3/5 rounded-md" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-10 xl:p-12 2xl:p-16 min-h-full">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl xl:max-w-5xl 2xl:max-w-6xl mx-auto space-y-6 xl:space-y-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl md:text-3xl xl:text-4xl 2xl:text-5xl font-black text-slate-900">
            Persona Management
          </h1>
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={handleRefresh}
            disabled={refreshing || loading || isLoading}
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>

        {/* Personal vs Organization toggle (no playlist) */}
        <div className="flex gap-2 p-1 rounded-xl bg-slate-100 w-fit">
          <button
            type="button"
            onClick={() => {}}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold transition-colors pointer-events-none ${
              isPersonal ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
            }`}
            aria-pressed={isPersonal}
          >
            <User className="w-4 h-4" />
            Personal profile
          </button>
          <button
            type="button"
            onClick={() => {}}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold transition-colors pointer-events-none ${
              !isPersonal ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
            }`}
            aria-pressed={!isPersonal}
          >
            <Building2 className="w-4 h-4" />
            Organization
          </button>
        </div>
        <p className="text-slate-500 text-sm">
          Persona is controlled by the profile selector in the header. Switch between personal and organization there.
        </p>

        {error && (
          <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-red-800">
            <p className="font-bold">{error}</p>
          </div>
        )}

        {/* Build / Regenerate / Delete card for current mode */}
        <div className="rounded-2xl border border-slate-100 bg-white p-6 xl:p-8 space-y-4">
          <h2 className="text-lg xl:text-xl font-black text-slate-900 flex items-center gap-2">
            {isPersonal ? (
              <>
                <User className="w-5 h-5 text-primary" />
                Personal persona
              </>
            ) : (
              <>
                <Building2 className="w-5 h-5 text-primary" />
                Organization persona
              </>
            )}
          </h2>
          <p className="text-slate-500 text-sm">
            {isPersonal
              ? "One persona for your profile. Built from your posts."
              : `One persona for ${selectedOrganization?.page_name ?? "this organization"}. Built from organization posts.`}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <label className="flex items-center gap-2 text-slate-600 text-sm font-medium">
              Max posts:
              <select
                value={maxPosts}
                onChange={(e) => setMaxPosts(Number(e.target.value))}
                className="rounded-lg border border-slate-200 px-3 py-2 text-slate-800 font-bold bg-white"
              >
                {[10, 20, 30, 50, 100].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={handleBuild}
              disabled={building || regenerating}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-white font-bold text-sm hover:opacity-90 disabled:opacity-50"
            >
              <Sparkles className={`w-4 h-4 ${building ? "animate-pulse" : ""}`} />
              {building ? "Building…" : isPersonal ? "Build personal persona" : "Build organization persona"}
            </button>
            {hasPersona && (
              <>
                <button
                  type="button"
                  onClick={handleRegenerate}
                  disabled={regenerating || building}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-sm disabled:opacity-50"
                >
                  <RefreshCw className={`w-4 h-4 ${regenerating ? "animate-spin" : ""}`} />
                  {regenerating ? "Regenerating…" : "Regenerate"}
                </button>
                <button
                  type="button"
                  onClick={isPersonal ? openDeletePersonalModal : openDeleteOrganizationModal}
                  disabled={deleting}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-red-200 bg-red-50 text-red-700 font-bold text-sm hover:bg-red-100 disabled:opacity-50"
                >
                  <Trash2 className="w-4 h-4" />
                  {deleting ? "Deleting…" : "Delete"}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Delete persona confirmation modal */}
        {deletePersonaTarget && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
            onClick={closeDeletePersonaModal}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-xl p-6 xl:p-8"
            >
              <div className="flex items-start gap-4 mb-6">
                <div className="shrink-0 w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                  <Trash2 className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <h2 className="text-xl font-black text-slate-900 mb-1">
                    {deletePersonaTarget === "personal" ? "Delete personal persona?" : "Delete organization persona?"}
                  </h2>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    {deletePersonaTarget === "personal" ? (
                      "Your personal persona will be permanently removed. This cannot be undone."
                    ) : (
                      <>
                        Persona for{" "}
                        <span className="font-semibold text-slate-800">
                          &quot;{selectedOrganization?.page_name ?? "this organization"}&quot;
                        </span>{" "}
                        will be permanently removed. This cannot be undone.
                      </>
                    )}
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={closeDeletePersonaModal}
                  disabled={deleting}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={confirmDeletePersona}
                  disabled={deleting}
                  className="flex-1 py-2.5 rounded-xl bg-red-600 text-white font-bold hover:bg-red-700 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                  Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {loading && !persona && mode === "organization" && selectedOrganizationId && (
          <div className="rounded-2xl border border-slate-100 bg-white p-8 flex items-center justify-center">
            <div className="animate-pulse text-slate-500 font-medium">Loading persona…</div>
          </div>
        )}

        {!hasPersona && !loading && (
          <div className="rounded-2xl border border-slate-100 bg-white p-8 xl:p-12 text-center">
            <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-7 h-7 text-primary" />
            </div>
            <p className="text-slate-700 font-bold xl:text-lg mb-1">
              {isPersonal ? "No personal persona yet" : "No organization persona yet"}
            </p>
            <p className="text-slate-500 text-sm mb-6">
              {isPersonal
                ? "Build a personal persona so AI content uses your voice. We analyze your profile and posts to learn your style, topics, and audience."
                : "Build an organization persona from this organization's posts. Used for AI content when posting as the organization."}
            </p>
            <button
              type="button"
              onClick={handleBuild}
              disabled={building}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white font-bold text-sm hover:opacity-90 disabled:opacity-50 mx-auto"
            >
              <Sparkles className={`w-4 h-4 ${building ? "animate-pulse" : ""}`} />
              {building ? "Building…" : isPersonal ? "Build personal persona" : "Build organization persona"}
            </button>
          </div>
        )}

        {hasPersona && personaData && (
          <div className="space-y-4">
            {(persona.created_at ?? persona.updated_at) && (
              <p className="text-slate-500 text-sm">
                {persona.updated_at && (
                  <span>Updated {new Date(persona.updated_at).toLocaleDateString()}.</span>
                )}
                {persona.created_at && !persona.updated_at && (
                  <span>Created {new Date(persona.created_at).toLocaleDateString()}.</span>
                )}
              </p>
            )}

            {personaData.writing_style && (
              <Section
                title="Writing style"
                icon={Type}
                expanded={expandedSections.writing_style}
                onToggle={() => toggleSection("writing_style")}
                sectionKey="writing_style"
                canEdit={!!personaData}
                onEditClick={() => handleStartEditSection("writing_style")}
                isEditing={editingSection === "writing_style"}
                editValue={sectionEditJson}
                onEditChange={setSectionEditJson}
                onApply={handleApplySectionEdit}
                onCancel={handleCancelSectionEdit}
              >
                <div className="text-slate-700 text-sm">
                  <PersonaTable data={personaData.writing_style as Record<string, unknown>} />
                </div>
              </Section>
            )}

            {personaData.topics_keywords && (
              <Section
                title="Topics & keywords"
                icon={Tag}
                expanded={expandedSections.topics_keywords}
                onToggle={() => toggleSection("topics_keywords")}
                sectionKey="topics_keywords"
                canEdit={!!personaData}
                onEditClick={() => handleStartEditSection("topics_keywords")}
                isEditing={editingSection === "topics_keywords"}
                editValue={sectionEditJson}
                onEditChange={setSectionEditJson}
                onApply={handleApplySectionEdit}
                onCancel={handleCancelSectionEdit}
              >
                <div className="text-slate-700 text-sm">
                  <PersonaTable data={personaData.topics_keywords as Record<string, unknown>} />
                </div>
              </Section>
            )}

            {personaData.content_patterns && (
              <Section
                title="Content patterns"
                icon={Layout}
                expanded={expandedSections.content_patterns}
                onToggle={() => toggleSection("content_patterns")}
                sectionKey="content_patterns"
                canEdit={!!personaData}
                onEditClick={() => handleStartEditSection("content_patterns")}
                isEditing={editingSection === "content_patterns"}
                editValue={sectionEditJson}
                onEditChange={setSectionEditJson}
                onApply={handleApplySectionEdit}
                onCancel={handleCancelSectionEdit}
              >
                <div className="text-slate-700 text-sm">
                  <PersonaTable data={personaData.content_patterns as Record<string, unknown>} />
                </div>
              </Section>
            )}

            {personaData.audience && (
              <Section
                title="Audience"
                icon={Users}
                expanded={expandedSections.audience}
                onToggle={() => toggleSection("audience")}
                sectionKey="audience"
                canEdit={!!personaData}
                onEditClick={() => handleStartEditSection("audience")}
                isEditing={editingSection === "audience"}
                editValue={sectionEditJson}
                onEditChange={setSectionEditJson}
                onApply={handleApplySectionEdit}
                onCancel={handleCancelSectionEdit}
              >
                <div className="text-slate-700 text-sm">
                  <PersonaTable data={personaData.audience as Record<string, unknown>} />
                </div>
              </Section>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
}


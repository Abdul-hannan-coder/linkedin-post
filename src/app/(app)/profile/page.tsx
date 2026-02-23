"use client";

import { useState, useEffect, useRef } from "react";
import { useLinkedInContext } from "@/lib/hooks/linkedin/context/LinkedInContext";
import { fetchLinkedInUserProfile } from "@/lib/hooks/linkedin/profile/api";
import { useAuthContext } from "@/lib/hooks/auth/AuthContext";
import { resendVerificationEmailRequest, changePasswordRequest } from "@/lib/hooks/auth/api";
import Image from "next/image";
import { User, Building2, RefreshCw, Mail, Link2, ShieldCheck, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import type { LinkedInUserProfile } from "@/lib/hooks/linkedin/profile/types";

export default function ProfilePage() {
  const { user: authUser } = useAuthContext();
  const { mode, selectedOrganization } = useLinkedInContext();
  const [profile, setProfile] = useState<LinkedInUserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [accountError, setAccountError] = useState<string | null>(null);
  const [accountSuccess, setAccountSuccess] = useState<string | null>(null);
  const [resendLoading, setResendLoading] = useState(false);
  const [changePwLoading, setChangePwLoading] = useState(false);
  const [showChangePw, setShowChangePw] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const initialFetchDone = useRef(false);

  const loadProfile = async (forceRefresh = false) => {
    if (forceRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const res = await fetchLinkedInUserProfile({ forceRefresh: false });
      if (res.success && res.profile) {
        setProfile(res.profile);
      } else {
        setProfile(null);
      }
    } catch (e) {
      setProfile(null);
      setError(e instanceof Error ? e.message : "Failed to load profile");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (initialFetchDone.current) return;
    initialFetchDone.current = true;
    if (mode === "personal") loadProfile(false);
    else setLoading(false);
  }, [mode]);

  useEffect(() => {
    if (mode === "personal" && initialFetchDone.current) loadProfile(false);
  }, [mode]);

  const handleRefresh = () => loadProfile(true);

  const handleResendVerification = async () => {
    setAccountError(null);
    setAccountSuccess(null);
    setResendLoading(true);
    try {
      await resendVerificationEmailRequest();
      setAccountSuccess("Verification email sent. Check your inbox.");
    } catch (e) {
      setAccountError(e instanceof Error ? e.message : "Failed to send");
    } finally {
      setResendLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setAccountError(null);
    setAccountSuccess(null);
    if (newPassword !== confirmPassword) {
      setAccountError("New passwords do not match");
      return;
    }
    setChangePwLoading(true);
    try {
      await changePasswordRequest(currentPassword, newPassword);
      setAccountSuccess("Password updated successfully.");
      setShowChangePw(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (e) {
      setAccountError(e instanceof Error ? e.message : "Failed to update password");
    } finally {
      setChangePwLoading(false);
    }
  };

  if (mode === "organization" && !selectedOrganization) {
    return (
      <div className="p-6 md:p-10 xl:p-12 2xl:p-16 min-h-full">
        <div className="max-w-4xl mx-auto">
          <p className="text-slate-600">Please select an organization from the header to view its details.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-10 xl:p-12 2xl:p-16 min-h-full">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <h1 className="text-3xl font-black text-slate-900">Profile</h1>
          {mode === "personal" && (
            <Button
              variant="outline"
              className="gap-2"
              onClick={handleRefresh}
              disabled={refreshing || loading}
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
              Refresh
            </Button>
          )}
        </div>

        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-800">{error}</div>
        )}

        {authUser && (
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Lock className="w-5 h-5 text-primary" />
              Account
            </h2>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <Mail className="w-4 h-4 text-slate-500" />
              <span className="text-slate-700">{authUser.email}</span>
              {authUser.email_verified ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">
                  <ShieldCheck className="w-3 h-3" /> Verified
                </span>
              ) : (
                <>
                  <span className="inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
                    Not verified
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={resendLoading}
                    onClick={handleResendVerification}
                  >
                    {resendLoading ? "Sending…" : "Resend verification email"}
                  </Button>
                </>
              )}
            </div>
            {accountError && (
              <p className="text-red-600 text-sm mt-2">{accountError}</p>
            )}
            {accountSuccess && (
              <p className="text-green-600 text-sm mt-2">{accountSuccess}</p>
            )}
            <div className="mt-4">
              {!showChangePw ? (
                <Button type="button" variant="outline" size="sm" onClick={() => setShowChangePw(true)}>
                  Change password
                </Button>
              ) : (
                <form className="mt-2 space-y-3 max-w-sm" onSubmit={handleChangePassword}>
                  <Input
                    type="password"
                    placeholder="Current password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    disabled={changePwLoading}
                    className="rounded-xl"
                    required
                  />
                  <Input
                    type="password"
                    placeholder="New password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    disabled={changePwLoading}
                    className="rounded-xl"
                    required
                    minLength={6}
                  />
                  <Input
                    type="password"
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    disabled={changePwLoading}
                    className="rounded-xl"
                    required
                    minLength={6}
                  />
                  <div className="flex gap-2">
                    <Button type="submit" disabled={changePwLoading} className="rounded-xl">
                      {changePwLoading ? "Updating…" : "Update password"}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => {
                        setShowChangePw(false);
                        setCurrentPassword("");
                        setNewPassword("");
                        setConfirmPassword("");
                        setAccountError(null);
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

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

        {mode === "personal" && (loading && !profile ? (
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
        ))}
      </div>
    </div>
  );
}

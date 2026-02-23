"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronDown, Loader2, LogOut, MessageCircle, X, Info, Settings } from "lucide-react";
import { cn } from "@/lib/utils";
import { getUserPhone, setUserPhone, deleteUserPhone } from "@/lib/hooks/userPhone/api";
import { deleteLinkedInToken } from "@/lib/hooks/linkedin/token/api";
import { WHATSAPP_BUSINESS_NUMBER, FRONTEND_URLS } from "@/lib/config";
import { useAuthContext } from "@/lib/hooks/auth/AuthContext";
import { motion, AnimatePresence } from "framer-motion";

export default function LinkedInHeaderProfile() {
  const { user, checkLinkedInToken } = useAuthContext();
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [showWhatsAppModal, setShowWhatsAppModal] = useState(false);
  const [showWhatsAppSuccessModal, setShowWhatsAppSuccessModal] = useState(false);
  const [whatsAppPhoneInput, setWhatsAppPhoneInput] = useState("");
  const [whatsAppSavedPhone, setWhatsAppSavedPhone] = useState<string | null>(null);
  const [whatsAppLoading, setWhatsAppLoading] = useState(false);
  const [whatsAppSaving, setWhatsAppSaving] = useState(false);
  const [whatsAppRemoving, setWhatsAppRemoving] = useState(false);
  const [whatsAppConnectedForDropdown, setWhatsAppConnectedForDropdown] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (showProfileDropdown && user) {
      getUserPhone()
        .then((res) => {
          if (res.success && res.data?.phone_number) {
            setWhatsAppConnectedForDropdown(res.data.phone_number);
          } else {
            setWhatsAppConnectedForDropdown(null);
          }
        })
        .catch(() => setWhatsAppConnectedForDropdown(null));
    }
  }, [showProfileDropdown, user]);

  if (!mounted || !user) return null;

  const handleOpenWhatsAppModal = async () => {
    setShowProfileDropdown(false);
    setShowWhatsAppModal(true);
    setWhatsAppLoading(true);
    try {
      const res = await getUserPhone();
      if (res.success && res.data?.phone_number) {
        setWhatsAppSavedPhone(res.data.phone_number);
        setWhatsAppPhoneInput(res.data.phone_number);
      } else {
        setWhatsAppSavedPhone(null);
        setWhatsAppPhoneInput("");
      }
    } catch {
      setWhatsAppSavedPhone(null);
      setWhatsAppPhoneInput("");
    } finally {
      setWhatsAppLoading(false);
    }
  };

  const handleSaveWhatsAppPhone = async () => {
    const trimmed = whatsAppPhoneInput.trim();
    if (!trimmed) {
      alert("Please enter your WhatsApp number");
      return;
    }
    setWhatsAppSaving(true);
    try {
      const res = await setUserPhone(trimmed);
      if (res.success && res.data?.phone_number) {
        setWhatsAppSavedPhone(res.data.phone_number);
        setWhatsAppPhoneInput(res.data.phone_number);
        setWhatsAppConnectedForDropdown(res.data.phone_number);
        setShowWhatsAppModal(false);
        setShowWhatsAppSuccessModal(true);
      } else {
        alert(res.message || "Failed to save WhatsApp number");
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to save WhatsApp number");
    } finally {
      setWhatsAppSaving(false);
    }
  };

  const handleRemoveWhatsAppPhone = async () => {
    if (!confirm("Remove your linked WhatsApp number?")) return;
    setWhatsAppRemoving(true);
    try {
      const res = await deleteUserPhone();
      if (res.success) {
        setWhatsAppSavedPhone(null);
        setWhatsAppPhoneInput("");
        setWhatsAppConnectedForDropdown(null);
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to remove WhatsApp number");
    } finally {
      setWhatsAppRemoving(false);
    }
  };

  const handleDisconnect = async () => {
    if (disconnecting) return;
    if (
      !window.confirm(
        "Are you sure you want to disconnect your LinkedIn account? You can link another account later."
      )
    ) {
      return;
    }
    try {
      setDisconnecting(true);
      await deleteLinkedInToken();
      setShowProfileDropdown(false);
      try {
        await checkLinkedInToken(true);
      } catch {
        // ignore
      }
      window.location.href = FRONTEND_URLS.LINKEDIN_CONNECT;
    } catch (err) {
      console.error("Failed to disconnect LinkedIn:", err);
      alert("Failed to disconnect LinkedIn account. Please try again.");
      setDisconnecting(false);
    }
  };

  const getDisplayName = () => {
    if (user.full_name) return user.full_name;
    if (user.username) return user.username;
    if (user.email) return user.email.split("@")[0];
    return "User";
  };

  const getUserInitials = () => {
    const name = user.full_name || user.username || user.email || "User";
    return name
      .split(" ")
      .map((word: string) => word[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="relative flex items-center">
      <button
        onClick={() => setShowProfileDropdown(!showProfileDropdown)}
        className="flex items-center gap-2 focus:outline-none"
      >
        <div className="w-10 h-10 rounded-full bg-primary/10 border-2 border-slate-200 flex items-center justify-center hover:border-primary transition-colors flex-shrink-0">
          <span className="text-xs font-black text-primary">{getUserInitials()}</span>
        </div>
        <ChevronDown
          className={cn(
            "w-4 h-4 text-slate-400 transition-transform flex-shrink-0",
            showProfileDropdown && "rotate-180"
          )}
        />
      </button>
      <AnimatePresence>
        {showProfileDropdown && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setShowProfileDropdown(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute top-full mt-2 right-0 w-64 bg-white rounded-2xl shadow-2xl border border-slate-100 py-2 z-50 overflow-hidden"
            >
              <div className="px-4 py-3 border-b border-slate-100">
                <p className="text-sm font-black text-slate-900 truncate">
                  {getDisplayName()}
                </p>
                <p className="text-xs text-slate-400 truncate">{user.email ?? ""}</p>
              </div>
              <Link
                href="/settings"
                onClick={() => setShowProfileDropdown(false)}
                className="w-full px-4 py-3 flex items-center gap-3 transition-colors hover:bg-slate-50 text-slate-700"
              >
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Settings className="w-4 h-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0 text-left">
                  <p className="text-sm font-bold">Settings</p>
                  <p className="text-xs text-slate-400">Profile, password & email</p>
                </div>
              </Link>
              <button
                onClick={handleOpenWhatsAppModal}
                className="w-full px-4 py-3 text-left flex items-center gap-3 transition-colors hover:bg-slate-50 text-slate-700"
              >
                <div className="w-8 h-8 rounded-lg bg-[#25D366]/10 flex items-center justify-center flex-shrink-0">
                  <MessageCircle className="w-4 h-4 text-[#25D366]" />
                </div>
                <div className="flex-1 min-w-0 text-left">
                  <div className="flex items-center gap-1.5">
                    <p className="text-sm font-bold">
                      {whatsAppConnectedForDropdown
                        ? "WhatsApp Connected"
                        : "Connect WhatsApp"}
                    </p>
                    {whatsAppConnectedForDropdown && (
                      <span
                        title={`Message ${WHATSAPP_BUSINESS_NUMBER} to post via WhatsApp`}
                        className="cursor-help inline-flex"
                      >
                        <Info className="w-3.5 h-3.5 text-slate-400" />
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400">
                    {whatsAppConnectedForDropdown
                      ? "Click to update or remove"
                      : "Link your number to post via WhatsApp"}
                  </p>
                </div>
              </button>
              <button
                onClick={handleDisconnect}
                disabled={disconnecting}
                className={cn(
                  "w-full px-4 py-3 text-left flex items-center gap-3 transition-colors hover:bg-red-50 text-red-600",
                  disconnecting && "opacity-50 cursor-not-allowed"
                )}
              >
                <div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center flex-shrink-0">
                  {disconnecting ? (
                    <Loader2 className="w-4 h-4 text-red-600 animate-spin" />
                  ) : (
                    <LogOut className="w-4 h-4 text-red-600" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold">
                    {disconnecting ? "Disconnecting..." : "Disconnect account"}
                  </p>
                  <p className="text-xs text-red-400">Remove LinkedIn connection</p>
                </div>
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* WhatsApp Success Modal */}
      <AnimatePresence>
        {showWhatsAppSuccessModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[220]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-100 p-6 z-[230]"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[#25D366]/20 flex items-center justify-center">
                    <MessageCircle className="w-6 h-6 text-[#25D366]" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-900">WhatsApp Connected</h3>
                    <p className="text-sm text-slate-500">
                      You can now post to LinkedIn via WhatsApp
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowWhatsAppSuccessModal(false)}
                  className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-500"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-slate-600 text-sm mb-4">
                Message on this number to use the WhatsApp agent for posting:
              </p>
              <p className="text-lg font-mono font-bold text-primary mb-6">
                {WHATSAPP_BUSINESS_NUMBER}
              </p>
              <button
                onClick={() => setShowWhatsAppSuccessModal(false)}
                className="w-full h-12 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold text-sm"
              >
                Close
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* WhatsApp Connect Modal */}
      <AnimatePresence>
        {showWhatsAppModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowWhatsAppModal(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[200]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-100 p-6 z-[210]"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#25D366]/10 flex items-center justify-center">
                    <MessageCircle className="w-5 h-5 text-[#25D366]" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-900">Connect WhatsApp</h3>
                    <p className="text-xs text-slate-400">
                      Link your WhatsApp number to post to LinkedIn via chat
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowWhatsAppModal(false)}
                  className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-500"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {whatsAppLoading ? (
                <div className="py-8 flex items-center justify-center">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
                      WhatsApp Number
                    </label>
                    <input
                      type="tel"
                      value={whatsAppPhoneInput}
                      onChange={(e) => setWhatsAppPhoneInput(e.target.value)}
                      placeholder="+1234567890"
                      className="w-full h-12 px-4 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-slate-900 font-medium"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={handleSaveWhatsAppPhone}
                      disabled={whatsAppSaving || !whatsAppPhoneInput.trim()}
                      className="flex-1 h-12 rounded-xl bg-[#25D366] hover:bg-[#20BD5A] disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-sm flex items-center justify-center gap-2"
                    >
                      {whatsAppSaving ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : null}
                      {whatsAppSaving ? "Saving..." : "Save"}
                    </button>
                    {whatsAppSavedPhone && (
                      <button
                        onClick={handleRemoveWhatsAppPhone}
                        disabled={whatsAppRemoving}
                        className="px-4 h-12 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-50 font-bold text-sm flex items-center justify-center gap-2"
                      >
                        {whatsAppRemoving && (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        )}
                        {whatsAppRemoving ? "Removing..." : "Remove"}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

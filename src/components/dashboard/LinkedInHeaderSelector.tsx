"use client";

import { RefreshCw, Loader2, AlertCircle, User, Building2 } from "lucide-react";
import { useLinkedInContext } from "@/lib/hooks/linkedin/context/LinkedInContext";
import { motion, AnimatePresence } from "framer-motion";

const scaleIn = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1 },
};

export default function LinkedInHeaderSelector() {
  const {
    mode,
    organizations,
    selectedOrganizationId,
    isLoading,
    error,
    setMode,
    setSelectedOrganization,
    refreshOrganizations,
    selectedOrganization,
  } = useLinkedInContext();

  const handleModeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newMode = e.target.value as "personal" | "organization";
    setMode(newMode);
  };

  const handleOrgChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const orgId = e.target.value;
    if (orgId) {
      setSelectedOrganization(orgId);
    } else {
      setSelectedOrganization(null);
    }
  };

  const handleRefresh = async () => {
    await refreshOrganizations();
  };

  if (isLoading && organizations.length === 0 && mode === "organization") {
    return (
      <motion.div
        initial="hidden"
        animate="visible"
        variants={scaleIn}
        className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg border border-gray-200 shadow-sm"
      >
        <Loader2 className="h-4 w-4 animate-spin text-gray-500" />
        <span className="text-sm text-gray-600">Loading organizations...</span>
      </motion.div>
    );
  }

  if (error && organizations.length === 0 && mode === "organization") {
    return (
      <motion.div
        initial="hidden"
        animate="visible"
        variants={scaleIn}
        className="flex items-center gap-2 px-4 py-2 bg-red-50 rounded-lg border border-red-200 shadow-sm"
      >
        <AlertCircle className="h-4 w-4 text-red-600" />
        <span className="text-sm text-red-600">Failed to load organizations</span>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={scaleIn}
      className="flex items-center gap-2"
    >
      {/* Mode Selector: Personal Profile | Organization */}
      <div className="relative">
        <motion.select
          value={mode}
          onChange={handleModeChange}
          whileFocus={{ scale: 1.02 }}
          className="appearance-none bg-white border border-gray-300 rounded-lg px-4 py-2 pr-8 text-sm font-medium text-gray-900 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent cursor-pointer min-w-[180px] shadow-sm transition-all duration-200"
        >
          <option value="personal">Personal Profile</option>
          <option value="organization">Organization</option>
        </motion.select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2">
          <motion.svg
            animate={{ rotate: 0 }}
            className="h-4 w-4 text-gray-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </motion.svg>
        </div>
      </div>

      {/* Organization Dropdown (only when mode is organization) */}
      {mode === "organization" && (
        <AnimatePresence>
          {organizations.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="flex items-center gap-2 px-4 py-2 bg-yellow-50 rounded-lg border border-yellow-200 shadow-sm"
            >
              <AlertCircle className="h-4 w-4 text-yellow-600" />
              <span className="text-sm text-yellow-600">No organizations connected</span>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="relative"
            >
              <motion.select
                value={selectedOrganizationId || ""}
                onChange={handleOrgChange}
                whileFocus={{ scale: 1.02 }}
                className="appearance-none bg-white border border-gray-300 rounded-lg px-4 py-2 pr-8 text-sm font-medium text-gray-900 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent cursor-pointer min-w-[200px] shadow-sm transition-all duration-200"
              >
                {organizations.map((org) => (
                  <option key={org.page_id} value={org.page_id}>
                    {org.page_name || org.page_id}
                  </option>
                ))}
              </motion.select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2">
                <Building2 className="h-4 w-4 text-gray-500" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      )}

      {/* Refresh Button (only when mode is organization) */}
      {mode === "organization" && (
        <motion.button
          onClick={handleRefresh}
          disabled={isLoading}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="p-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
          title="Refresh organizations list"
        >
          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0, rotate: -180 }}
                animate={{ opacity: 1, rotate: 0 }}
                exit={{ opacity: 0, rotate: 180 }}
                transition={{ duration: 0.2 }}
              >
                <Loader2 className="h-4 w-4 animate-spin text-gray-600" />
              </motion.div>
            ) : (
              <motion.div
                key="refresh"
                initial={{ opacity: 0, rotate: 180 }}
                animate={{ opacity: 1, rotate: 0 }}
                exit={{ opacity: 0, rotate: -180 }}
                whileHover={{ rotate: 180 }}
                transition={{ duration: 0.3 }}
              >
                <RefreshCw className="h-4 w-4 text-gray-600" />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.button>
      )}

      {/* Selected Mode Indicator */}
      <AnimatePresence>
        {mode === "personal" ? (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-primary/10 rounded-lg border border-primary/20"
          >
            <User className="h-3 w-3 text-primary" />
            <span className="text-xs font-medium text-primary">Personal Profile</span>
          </motion.div>
        ) : selectedOrganization ? (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-primary/10 rounded-lg border border-primary/20"
          >
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-2 h-2 bg-primary rounded-full"
            />
            <span className="text-xs font-medium text-primary">
              {selectedOrganization.page_name}
            </span>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.div>
  );
}

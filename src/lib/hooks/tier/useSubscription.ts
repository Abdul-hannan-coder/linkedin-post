"use client";

import { useState, useEffect, useCallback } from "react";
import { getUserUsage, type UsageResponse } from "./api";

const STORAGE_KEY_PREFIX = "postsiva_subscription";

export interface SubscriptionInfo {
  platform: string;
  tier_name: string;
  is_paid: boolean;
  is_unlimited: boolean;
  credits_expire_at: string | null;
  is_expired: boolean;
  usage: UsageResponse | null;
}

const defaultSubscription = (platform: string): SubscriptionInfo => ({
  platform,
  tier_name: "free",
  is_paid: false,
  is_unlimited: false,
  credits_expire_at: null,
  is_expired: false,
  usage: null,
});

/**
 * Hook to check and manage user subscription status for a platform.
 * Calls getUserUsage(platform) and stores result in localStorage.
 */
export function useSubscription(platform: string = "linkedin") {
  const [subscription, setSubscription] = useState<SubscriptionInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasLocal, setHasLocal] = useState(false);
  const storageKey = `${STORAGE_KEY_PREFIX}_${platform}`;

  const checkSubscription = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await getUserUsage(platform);

      if (response.success && response.usage) {
        const usage = response.usage;
        const isPaid = usage.current_tier_name !== "free";

        const subscriptionInfo: SubscriptionInfo = {
          platform,
          tier_name: usage.current_tier_name,
          is_paid: isPaid,
          is_unlimited: usage.is_unlimited,
          credits_expire_at: usage.credits_expire_at,
          is_expired: usage.is_expired,
          usage,
        };

        setSubscription(subscriptionInfo);

        if (typeof window !== "undefined") {
          localStorage.setItem(storageKey, JSON.stringify(subscriptionInfo));
        }
      } else {
        const fallback = defaultSubscription(platform);
        setSubscription(fallback);
        if (typeof window !== "undefined") {
          localStorage.setItem(storageKey, JSON.stringify(fallback));
        }
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to check subscription";
      setError(errorMessage);
      if (typeof window !== "undefined") {
        const stored = localStorage.getItem(storageKey);
        if (stored) {
          try {
            setSubscription(JSON.parse(stored));
          } catch {
            setSubscription(defaultSubscription(platform));
          }
        } else {
          setSubscription(defaultSubscription(platform));
        }
      }
    } finally {
      setLoading(false);
    }
  }, [platform, storageKey]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const stored = localStorage.getItem(storageKey);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setSubscription(parsed);
        setHasLocal(true);
        setLoading(false);
      } catch {
        setSubscription(defaultSubscription(platform));
        setLoading(false);
      }
    } else {
      setSubscription(defaultSubscription(platform));
      setLoading(false);
    }
  }, [platform, storageKey]);

  useEffect(() => {
    if (hasLocal) return;
    checkSubscription();
  }, [checkSubscription, hasLocal]);

  return {
    subscription,
    loading,
    error,
    checkSubscription,
    refreshSubscription: checkSubscription,
  };
}

/**
 * Get subscription from localStorage for a platform (for non-hook usage).
 */
export function getStoredSubscription(platform: string = "linkedin"): SubscriptionInfo | null {
  if (typeof window === "undefined") return null;

  const storageKey = `${STORAGE_KEY_PREFIX}_${platform}`;
  const stored = localStorage.getItem(storageKey);
  if (!stored) return null;

  try {
    return JSON.parse(stored);
  } catch {
    return null;
  }
}

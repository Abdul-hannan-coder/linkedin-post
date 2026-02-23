"use client";

import { useState } from "react";
import Link from "next/link";
import { useSubscription } from "@/lib/hooks/tier/useSubscription";
import { getUserUsage } from "@/lib/hooks/tier/api";
import { Brain, RefreshCw, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

const PLATFORM = "linkedin";

export default function AIUsagePage() {
  const { subscription, loading, refreshSubscription } = useSubscription(PLATFORM);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRefresh = async () => {
    setRefreshing(true);
    setError(null);
    try {
      await getUserUsage(PLATFORM, { forceRefresh: false });
      await refreshSubscription();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to refresh");
    } finally {
      setRefreshing(false);
    }
  };

  const u = subscription?.usage;

  return (
    <div className="p-6 md:p-10 xl:p-12 2xl:p-16 min-h-full">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-black text-slate-900">AI Usage</h1>
          <Button
            variant="outline"
            className="gap-2"
            onClick={handleRefresh}
            disabled={refreshing || loading}
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-800 text-sm">
            {error}
          </div>
        )}

        {loading && !u ? (
          <Skeleton className="h-64 rounded-2xl" />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Brain className="w-5 h-5 text-primary" />
                  Current plan
                </h2>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-2xl font-bold text-slate-900 capitalize">
                  {subscription?.tier_name ?? "—"}
                </p>
                {subscription?.credits_expire_at && !subscription?.is_expired && (
                  <p className="text-sm text-slate-500">
                    Credits expire: {new Date(subscription.credits_expire_at).toLocaleDateString()}
                  </p>
                )}
                {subscription?.is_expired && (
                  <p className="text-sm text-amber-600 font-medium">Credits expired — upgrade to continue</p>
                )}
                <Link href="/pricing">
                  <Button variant="outline" size="sm" className="mt-2">
                    View plans
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {u && (
              <Card>
                <CardHeader>
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Zap className="w-5 h-5 text-primary" />
                    Credits
                  </h2>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-600">AI generation</span>
                    <span className="font-medium">
                      {u.is_unlimited ? "Unlimited" : `${u.ai_generation_remaining} left`}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Image generation</span>
                    <span className="font-medium">
                      {u.is_unlimited ? "Unlimited" : `${u.image_generation_remaining} left`}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Image editing</span>
                    <span className="font-medium">
                      {u.is_unlimited ? "Unlimited" : `${u.image_editing_remaining} left`}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Posts</span>
                    <span className="font-medium">
                      {u.is_unlimited ? "Unlimited" : `${u.posts_remaining} left`}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Scheduling</span>
                    <span className="font-medium">
                      {u.is_unlimited ? "Unlimited" : `${u.post_scheduling_remaining} left`}
                    </span>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

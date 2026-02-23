"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { getMyOrders, type Order } from "@/lib/hooks/tier/api";
import { RefreshCw, FileCheck, Clock, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

const PLATFORM = "linkedin";

function formatDate(s: string | null | undefined): string {
  if (!s) return "—";
  try {
    return new Date(s).toLocaleString();
  } catch {
    return "—";
  }
}

export default function VerificationPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadOrders = async (forceRefresh = false) => {
    if (forceRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const res = await getMyOrders(PLATFORM);
      if (res.success && Array.isArray(res.orders)) {
        setOrders(res.orders);
      } else {
        setOrders([]);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load orders");
      setOrders([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadOrders(false);
  }, []);

  const handleRefresh = () => loadOrders(true);

  return (
    <div className="p-6 md:p-10 xl:p-12 2xl:p-16 min-h-full">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-black text-slate-900">My orders</h1>
          <div className="flex gap-2">
            <Button variant="outline" className="gap-2" onClick={handleRefresh} disabled={refreshing || loading}>
              <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
              Refresh
            </Button>
            <Link href="/checkout">
              <Button>New order</Button>
            </Link>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-800 text-sm">
            {error}
          </div>
        )}

        {loading && orders.length === 0 ? (
          <Skeleton className="h-48 rounded-2xl" />
        ) : orders.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <FileCheck className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-600 font-medium">No orders yet</p>
              <p className="text-slate-500 text-sm mt-1">Submit a payment from the checkout page.</p>
              <Link href="/checkout">
                <Button className="mt-4">Go to checkout</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <Card key={order.id}>
                <CardHeader className="flex flex-row items-center justify-between gap-4">
                  <div>
                    <h2 className="font-bold text-slate-900">
                      Order #{order.id} — {order.tier_name ?? "—"}
                    </h2>
                    <p className="text-sm text-slate-500">
                      {order.amount_paid} {order.currency} · {formatDate(order.created_at)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {order.is_approved && (
                      <span className="inline-flex items-center gap-1 text-sm font-medium text-green-600">
                        <FileCheck className="w-4 h-4" />
                        Approved
                      </span>
                    )}
                    {order.is_pending && (
                      <span className="inline-flex items-center gap-1 text-sm font-medium text-amber-600">
                        <Clock className="w-4 h-4" />
                        Pending
                      </span>
                    )}
                    {order.is_rejected && (
                      <span className="inline-flex items-center gap-1 text-sm font-medium text-red-600">
                        <XCircle className="w-4 h-4" />
                        Rejected
                      </span>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="text-sm text-slate-600">
                  <p>Transaction ID: {order.transaction_id}</p>
                  <p>Sender: {order.sender_number}</p>
                  {order.admin_notes && (
                    <p className="mt-2 text-slate-500">Note: {order.admin_notes}</p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <Link href="/subscription">
          <Button variant="outline">Back to subscription</Button>
        </Link>
      </div>
    </div>
  );
}

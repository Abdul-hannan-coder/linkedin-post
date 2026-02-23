"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { getPlatformTiers, createOrder, uploadPaymentScreenshot, type Tier } from "@/lib/hooks/tier/api";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const PLATFORM = "linkedin";

function CheckoutContent() {
  const searchParams = useSearchParams();
  const tierIdParam = searchParams.get("tier_id");
  const [tiers, setTiers] = useState<Tier[]>([]);
  const [selectedTier, setSelectedTier] = useState<Tier | null>(null);
  const [transactionId, setTransactionId] = useState("");
  const [senderNumber, setSenderNumber] = useState("");
  const [amountPaid, setAmountPaid] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [userNotes, setUserNotes] = useState("");
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingScreenshot, setUploadingScreenshot] = useState(false);
  const [success, setSuccess] = useState<{ orderId: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPlatformTiers(PLATFORM)
      .then((res) => {
        if (res.success && res.tiers) {
          const active = res.tiers.filter((t) => t.is_active);
          setTiers(active);
          const id = tierIdParam ? parseInt(tierIdParam, 10) : undefined;
          const tier = id ? active.find((t) => t.id === id) : active[0];
          setSelectedTier(tier ?? null);
          if (tier) setAmountPaid(String(tier.price_usd));
        }
      })
      .catch(() => setError("Failed to load plans"))
      .finally(() => setLoading(false));
  }, [tierIdParam]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTier) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await createOrder({
        platform: PLATFORM,
        tier_id: selectedTier.id,
        transaction_id: transactionId.trim(),
        sender_number: senderNumber.trim(),
        amount_paid: parseFloat(amountPaid) || selectedTier.price_usd,
        currency: currency.trim() || "USD",
        user_notes: userNotes.trim() || null,
      });
      if (res.success && res.order) {
        setSuccess({ orderId: res.order.id });
        if (screenshotFile) {
          setUploadingScreenshot(true);
          try {
            await uploadPaymentScreenshot(res.order.id, screenshotFile);
          } catch {
            setError("Order created but screenshot upload failed.");
          } finally {
            setUploadingScreenshot(false);
          }
        }
      } else {
        setError(res.message ?? "Order creation failed");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Order failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Skeleton className="h-64 rounded-2xl" />;
  }

  if (success) {
    return (
      <div className="p-6 md:p-10 xl:p-12 2xl:p-16 min-h-full">
        <div className="max-w-md mx-auto text-center space-y-6">
          <h1 className="text-2xl font-bold text-slate-900">Order submitted</h1>
          <p className="text-slate-600">
            Your order has been submitted. We will verify your payment and activate your plan soon.
          </p>
          <Link href="/verification">
            <Button>View my orders</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-10 xl:p-12 2xl:p-16 min-h-full">
      <div className="max-w-md mx-auto space-y-6">
        <Link href="/pricing" className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-900 text-sm">
          <ArrowLeft className="w-4 h-4" />
          Back to pricing
        </Link>
        <h1 className="text-3xl font-black text-slate-900">Checkout</h1>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-800 text-sm">
            {error}
          </div>
        )}

        <Card>
          <CardHeader>
            <h2 className="text-lg font-bold text-slate-900">Payment details</h2>
            <p className="text-sm text-slate-500">
              After sending payment, fill in the details below and optionally upload a screenshot.
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Plan</label>
                <select
                  value={selectedTier?.id ?? ""}
                  onChange={(e) => {
                    const t = tiers.find((x) => x.id === Number(e.target.value));
                    setSelectedTier(t ?? null);
                    if (t) setAmountPaid(String(t.price_usd));
                  }}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  required
                >
                  {tiers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.display_name ?? t.tier_name} — ${t.price_usd}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Transaction ID *</label>
                <Input
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  placeholder="Transaction / reference ID"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Sender number / email *</label>
                <Input
                  value={senderNumber}
                  onChange={(e) => setSenderNumber(e.target.value)}
                  placeholder="Phone or email used for payment"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Amount paid *</label>
                <Input
                  type="number"
                  step="0.01"
                  value={amountPaid}
                  onChange={(e) => setAmountPaid(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Currency</label>
                <Input
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  placeholder="USD"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Notes (optional)</label>
                <textarea
                  value={userNotes}
                  onChange={(e) => setUserNotes(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm min-h-[80px]"
                  placeholder="Any notes for verification"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Payment screenshot (optional)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setScreenshotFile(e.target.files?.[0] ?? null)}
                  className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:bg-primary file:text-white"
                />
              </div>
              <Button type="submit" className="w-full gap-2" disabled={submitting || uploadingScreenshot}>
                {(submitting || uploadingScreenshot) && <Loader2 className="w-4 h-4 animate-spin" />}
                {uploadingScreenshot ? "Uploading screenshot..." : "Submit order"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function CheckoutPage() {
  return (
    <Suspense fallback={<Skeleton className="h-64 rounded-2xl" />}>
      <CheckoutContent />
    </Suspense>
  );
}

export default CheckoutPage;

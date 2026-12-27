"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authClient, requestProtectedApi } from "@/lib/auth-client";
import { formatPrice } from "@/lib/utils";

type Order = {
  harvestTitle: string;
  quantity: number;
  totalPaisa: number;
  transactionId: string;
  status: string;
  paymentStatus: string;
  batchId?: string;
};

export function PaymentResult({ orderId, result }: { orderId: string; result: "success" | "fail" | "cancel" }) {
  const { data, isPending } = authClient.useSession();
  const [lookup, setLookup] = useState<{ order?: Order; message?: string } | null>(null);
  const signedIn = Boolean(data?.user);
  const validId = /^[a-f\d]{24}$/i.test(orderId);

  useEffect(() => {
    if (!signedIn || !validId) return;
    let active = true;
    async function loadOrder() {
      try {
        const response = await requestProtectedApi("/api/orders/" + orderId);
        if (!response.ok) throw new Error("The order could not be loaded.");
        const order: Order = await response.json();
        if (active) setLookup({ order });
      } catch {
        if (active) setLookup({ message: "We could not load this order. Check your orders or try again." });
      }
    }
    void loadOrder();
    return () => { active = false; };
  }, [signedIn, validId, orderId]);

  const order = lookup?.order;
  useEffect(() => {
    if (!order) return;
    const id = "payment-" + order.transactionId;
    if (order.paymentStatus === "Paid") toast.success("Payment confirmed.", { id });
    else if (order.paymentStatus === "Refund pending") toast.warning("Refund pending. Check My orders for updates.", { id });
    else if (order.paymentStatus === "Review pending") toast.warning("Payment is under review.", { id });
    else if (order.status === "Failed" && result === "fail") toast.error("Checkout did not complete.", { id });
    else if (order.status === "Failed" && result === "cancel") toast.info("Checkout cancelled.", { id });
  }, [order, result]);

  const backToBatch = order?.batchId && /^[a-f\d]{24}$/i.test(order.batchId) ? "/batches/" + order.batchId : null;
  const heading = order?.paymentStatus === "Paid" ? "Payment confirmed"
    : order?.paymentStatus === "Refund pending" ? "Refund pending"
    : result === "cancel" ? "Checkout cancelled"
    : result === "fail" ? "Checkout did not complete"
    : "Checking payment";
  return (
    <section className="site-container py-8 sm:py-14">
      <div className="mx-auto max-w-xl space-y-4 wrap-anywhere rounded-3xl border border-border bg-card p-5 sm:p-8">
        <h1 className="display-type text-3xl font-bold">{heading}</h1>
        <p className="text-sm text-muted-foreground">SSLCommerz sandbox checkout uses test payments.</p>
        {(isPending || (signedIn && validId && !lookup)) && <p role="status">Loading order…</p>}
        {!isPending && !signedIn && <Button asChild><Link href={`/login?next=${encodeURIComponent(`/payment/${result}?order=${orderId}`)}`}>Log in to view this order</Link></Button>}
        {lookup?.message && <p role="alert">{lookup.message}</p>}
        {result !== "success" && order?.paymentStatus === "Not paid" && (
          <p className="text-sm text-muted-foreground">No payment has been confirmed for this order.</p>
        )}
        {order && <dl className="space-y-1 text-sm">
          <dt className="font-semibold">Harvest</dt><dd>{order.harvestTitle}</dd>
          <dt className="font-semibold">Total</dt><dd>{order.quantity} kg · {formatPrice(order.totalPaisa / 100)}</dd>
          <dt className="font-semibold">Payment status</dt><dd>{order.paymentStatus}</dd>
          <dt className="font-semibold">Transaction</dt><dd>{order.transactionId}</dd>
        </dl>}
        <div className="grid gap-3 sm:flex sm:flex-wrap">
          {result !== "success" && <Button asChild><Link href={backToBatch || "/batches"}>{backToBatch ? "Back to batch" : "Browse harvests"}</Link></Button>}
          <Button variant="outline" asChild><Link href="/dashboard/user/orders">My orders</Link></Button>
        </div>
      </div>
    </section>
  );
}

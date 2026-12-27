"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { requestProtectedApi } from "@/lib/auth-client";
import { formatPrice } from "@/lib/utils";

type ServerOrder = {
  id: string;
  harvestTitle: string;
  quantity: number;
  totalPaisa: number;
  status: string;
  paymentStatus: string;
};

export function SandboxOrders() {
  const [orders, setOrders] = useState<ServerOrder[] | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const response = await requestProtectedApi("/api/orders/mine");
        if (!response.ok) throw new Error("Orders unavailable.");
        const result: ServerOrder[] = await response.json();
        if (active) setOrders(result);
      } catch {
        if (active) setError(true);
      }
    }
    void load();
    return () => { active = false; };
  }, []);

  return <section className="mb-6 space-y-3 rounded-2xl border border-border bg-card p-5">
    <h2 className="text-lg font-bold">SSLCommerz sandbox orders</h2>
    {error ? <p role="alert">Could not load your sandbox orders.</p>
      : !orders ? <p role="status">Loading sandbox orders…</p>
      : orders.length === 0 ? <p>No sandbox orders yet.</p>
      : <ul className="divide-y divide-border">{orders.map(order => <li key={order.id} className="py-3">
          <Link className="font-semibold text-primary underline" href={`/payment/success?order=${order.id}`}>{order.harvestTitle}</Link>
          <p className="text-sm">{order.quantity} kg · {formatPrice(order.totalPaisa / 100)} · {order.status} · {order.paymentStatus}</p>
        </li>)}</ul>}
  </section>;
}

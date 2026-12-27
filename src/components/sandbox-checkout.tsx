"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDemo } from "@/lib/demo-store";
import { requestProtectedApi } from "@/lib/auth-client";
import { availableKg, validateQuantity } from "@/lib/demo-logic";
import { formatPrice } from "@/lib/utils";
import { districts } from "@/lib/demo-data";
import type { DemoBatch } from "@/types/demo";

async function readResponse<T>(response: Response): Promise<T> {
  const result = await response.json();
  if (!response.ok) throw new Error(result.message || "The request could not be completed.");
  return result;
}

export function SandboxCheckout({ batch }: { batch: DemoBatch }) {
  const { user, hydrated } = useDemo();
  const [quantity, setQuantity] = useState(String(batch.minimumOrderKg));
  const [orderId, setOrderId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format();
  const harvestClosed = batch.harvestDate < today;
  const valid = !harvestClosed && validateQuantity(batch, Number(quantity));

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !valid || !user || user.role !== "buyer") return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setError("");
    setBusy(true);
    try {
      const gateway = await readResponse<{ configured: boolean }>(await fetch("/api/payments/status", { cache: "no-store" }));
      if (!gateway.configured) throw new Error("Sandbox checkout is currently unavailable.");
      const post = (url: string, body: object) => requestProtectedApi(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      let id = orderId;
      if (!id) {
        const order = await readResponse<{ id: string }>(await post("/api/orders", {
          batchId: batch.id, quantity: Number(quantity), district: values.district,
          address: values.address, phone: values.phone,
        }));
        id = order.id;
        setOrderId(id);
      }
      const checkout = await readResponse<{ checkoutUrl: string }>(await post(`/api/payments/${id}/start`, { postcode: values.postcode }));
      const url = new URL(checkout.checkoutUrl);
      if (url.protocol !== "https:" || url.hostname !== "sandbox.sslcommerz.com") {
        throw new Error("The server returned an invalid sandbox checkout link.");
      }
      window.location.assign(url.href);
    } catch (issue) {
      const message = issue instanceof Error ? issue.message : "Could not start checkout. Try again.";
      setError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  }

  return <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
    <h2 className="text-xl font-bold">Pre-order this harvest</h2>
    <p className="mt-2 text-sm text-muted-foreground">SSLCommerz sandbox · test payments only. Use sample delivery details.</p>
    {harvestClosed ? <p className="mt-4">The pre-order window for this harvest has closed.</p>
      : batch.status !== "Open" || availableKg(batch) < batch.minimumOrderKg
      ? <p className="mt-4">This harvest is unavailable for pre-order.</p>
      : !hydrated ? <p className="mt-4" role="status">Checking your account…</p>
      : !user ? <Button asChild className="mt-4"><Link href={`/login?next=${encodeURIComponent("/batches/" + batch.id)}`}>Log in to pre-order</Link></Button>
      : user.role !== "buyer" ? <p className="mt-4">Only buyers can place orders.</p>
      : <form className="mt-5 space-y-4" onSubmit={submit}>
        <label className="block space-y-2 text-sm font-medium">Buyer name<Input value={user.name} readOnly /></label>
        <label className="block space-y-2 text-sm font-medium">Email<Input value={user.email || ""} readOnly /></label>
        <label className="block space-y-2 text-sm font-medium">Quantity (kg)
          <Input type="number" min={batch.minimumOrderKg} max={availableKg(batch)} value={quantity} disabled={Boolean(orderId)} required onChange={e => setQuantity(e.target.value)} />
        </label>
        <label className="block space-y-2 text-sm font-medium">Delivery district
          <select name="district" defaultValue={user.district} disabled={Boolean(orderId)} className="h-11 w-full min-w-0 rounded-xl border border-border bg-background px-3 text-base sm:text-sm">
            {districts.map(district => <option key={district}>{district}</option>)}
          </select>
        </label>
        <label className="block space-y-2 text-sm font-medium">Delivery address
          <Input name="address" autoComplete="street-address" disabled={Boolean(orderId)} required maxLength={500} />
        </label>
        <label className="block space-y-2 text-sm font-medium">Phone
          <Input name="phone" type="tel" autoComplete="tel" defaultValue={user.phone || ""} disabled={Boolean(orderId)} required maxLength={30} />
        </label>
        <label className="block space-y-2 text-sm font-medium">Postal code
          <Input name="postcode" inputMode="numeric" autoComplete="postal-code" required maxLength={10} />
        </label>
        <p className="text-sm font-semibold">Estimated total {valid ? formatPrice(Number(quantity) * batch.pricePerKg + batch.deliveryCharge) : "—"}</p>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <Button type="submit" className="w-full sm:w-auto" disabled={busy || !valid}>{busy ? "Opening checkout…" : "Continue to sandbox payment"}</Button>
      </form>}
  </section>;
}

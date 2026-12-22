"use client";

import { useState } from "react";
import Link from "next/link";
import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatPrice } from "@/lib/utils";
import type { HarvestBatch } from "@/types/harvest";

export function OrderEstimate({ batch }: { batch: HarvestBatch }) {
  const available = Math.max(0, batch.totalKg - batch.bookedKg);
  const minimum = batch.minimumOrderKg;
  const [quantityText, setQuantityText] = useState(String(Math.min(minimum, available)));
  const quantity = Number(quantityText);
  const valid = Number.isInteger(quantity) && quantity >= minimum && quantity <= available;
  const subtotal = valid ? quantity * batch.pricePerKg : 0;
  const adjust = (amount: number) => setQuantityText(String(Math.min(available, Math.max(minimum, (Number.isFinite(quantity) ? quantity : minimum) + amount))));

  return (
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <h2 className="text-xl font-bold">Reserve your share</h2>
      <p className="mt-2 text-3xl font-bold text-primary">{formatPrice(batch.pricePerKg)} <span className="text-sm font-normal text-muted-foreground">/ kg</span></p>
      {available < minimum ? <p className="mt-5 rounded-xl bg-muted p-4 text-sm font-semibold">{available === 0 ? "This harvest is sold out." : "Not enough quantity remains for the minimum order."}</p> : <>
        <label htmlFor="quantity" className="mt-6 block text-sm font-medium">Quantity (kg)</label>
        <div className="mt-2 flex items-center gap-2">
          <Button variant="outline" size="icon" disabled={quantity <= minimum} aria-label="Decrease quantity" onClick={() => adjust(-1)}><Minus className="size-4" /></Button>
          <Input id="quantity" type="number" min={minimum} max={available} step={1} value={quantityText} onChange={event => setQuantityText(event.target.value)} className="text-center" />
          <Button variant="outline" size="icon" disabled={quantity >= available} aria-label="Increase quantity" onClick={() => adjust(1)}><Plus className="size-4" /></Button>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">Minimum {minimum} kg · {available.toLocaleString()} kg available</p>
        {!valid && <p className="mt-2 text-sm text-red-700" role="alert">Enter a whole number between {minimum} and {available} kg.</p>}
        <dl className="mt-6 space-y-3 border-t border-border pt-5 text-sm">
          <div className="flex justify-between"><dt>Harvest subtotal</dt><dd>{valid ? formatPrice(subtotal) : "—"}</dd></div>
          <div className="flex justify-between"><dt>Delivery</dt><dd>{formatPrice(batch.deliveryCharge)}</dd></div>
          <div className="flex justify-between border-t border-border pt-4 text-lg font-bold"><dt>Estimated total</dt><dd>{valid ? formatPrice(subtotal + batch.deliveryCharge) : "—"}</dd></div>
        </dl>
        {valid ? <Button asChild className="mt-6 w-full"><Link href="/login">Log in to pre-order</Link></Button> : <Button disabled className="mt-6 w-full">Log in to pre-order</Button>}
        <p className="mt-3 text-center text-xs text-muted-foreground">Frontend preview only. No booking or payment is processed.</p>
      </>}
    </section>
  );
}

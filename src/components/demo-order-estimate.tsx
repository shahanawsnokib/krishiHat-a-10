"use client";

// This component manages the buyer's pre-order form and estimated price.
// A demo order is saved to browser storage; it is not submitted to a server.
// Stock is deducted by the shared demo payment function only after payment simulation.
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatPrice } from "@/lib/utils";
import type { DemoBatch } from "@/types/demo";
import { useDemo, updateDemo, demoId } from "@/lib/demo-store";
import { availableKg, validateQuantity } from "@/lib/demo-logic";
import { districts } from "@/lib/demo-data";
export function DemoOrderEstimate({ batch }: { batch: DemoBatch }) {
  const router = useRouter();
  const { user } = useDemo();
  const available = availableKg(batch);
  const minimum = batch.minimumOrderKg;
  const [quantityText, setQuantityText] = useState(
    String(Math.min(minimum, available)),
  );
  const [checkout, setCheckout] = useState(false);
  const [district, setDistrict] = useState(user?.district ?? "Dhaka");
  const [address, setAddress] = useState("Sample delivery address");
  const [error, setError] = useState("");
  const quantity = Number(quantityText);
  const valid = validateQuantity(batch, quantity);
  const subtotal = valid ? quantity * batch.pricePerKg : 0;
  const adjust = (amount: number) =>
    setQuantityText(
      String(
        Math.min(
          available,
          Math.max(
            minimum,
            (Number.isFinite(quantity) ? Math.trunc(quantity) : minimum) +
              amount,
          ),
        ),
      ),
    );
  function createOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user || user.role !== "buyer" || !valid || !address.trim()) return;
    try {
      updateDemo((state) => {
        const current = state.batches.find((item) => item.id === batch.id);
        if (!current || !validateQuantity(current, quantity))
          throw new Error("The requested quantity is no longer available.");
        return {
          ...state,
          orders: [
            {
              id: demoId("KH"),
              buyerId: user.id,
              batchId: batch.id,
              quantity,
              pricePerKg: current.pricePerKg,
              deliveryCharge: current.deliveryCharge,
              district,
              address: address.trim(),
              createdAt: new Date().toISOString().slice(0, 10),
              status: "Awaiting payment",
              paymentStatus: "Not paid",
            },
            ...state.orders,
          ],
        };
      });
      router.push("/dashboard/buyer/orders");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not save the demo order.",
      );
    }
  }
  return (
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <h2 className="text-xl font-bold">Reserve your share</h2>
      <p className="mt-2 text-3xl font-bold text-primary">
        {formatPrice(batch.pricePerKg)}{" "}
        <span className="text-sm font-normal text-muted-foreground">/ kg</span>
      </p>
      {batch.status !== "Open" || available < minimum ? (
        <p className="mt-5 rounded-xl bg-muted p-4 text-sm font-semibold">
          {batch.status !== "Open"
            ? "This batch is no longer open."
            : available === 0
              ? "This harvest is sold out."
              : "Not enough quantity remains for the minimum order."}
        </p>
      ) : (
        <>
          <label htmlFor="quantity" className="mt-6 block text-sm font-medium">
            Quantity (kg)
          </label>
          <div className="mt-2 flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              disabled={quantity <= minimum}
              aria-label="Decrease quantity"
              onClick={() => adjust(-1)}
            >
              <Minus className="size-4" />
            </Button>
            <Input
              id="quantity"
              type="number"
              min={minimum}
              max={available}
              step={1}
              value={quantityText}
              onChange={(event) => setQuantityText(event.target.value)}
              className="text-center"
            />
            <Button
              variant="outline"
              size="icon"
              disabled={quantity >= available}
              aria-label="Increase quantity"
              onClick={() => adjust(1)}
            >
              <Plus className="size-4" />
            </Button>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Minimum {minimum} kg · {available.toLocaleString()} kg available
          </p>
          {!valid && (
            <p className="mt-2 text-sm text-red-700" role="alert">
              Enter a whole number between {minimum} and {available} kg.
            </p>
          )}
          <dl className="mt-6 space-y-3 border-t border-border pt-5 text-sm">
            <div className="flex justify-between">
              <dt>Harvest subtotal</dt>
              <dd>{valid ? formatPrice(subtotal) : "—"}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Delivery</dt>
              <dd>{formatPrice(batch.deliveryCharge)}</dd>
            </div>
            <div className="flex justify-between border-t border-border pt-4 text-lg font-bold">
              <dt>Estimated total</dt>
              <dd>
                {valid ? formatPrice(subtotal + batch.deliveryCharge) : "—"}
              </dd>
            </div>
          </dl>
          {!user ? (
            <Button asChild className="mt-6 w-full">
              <Link
                href={
                  "/login?next=" + encodeURIComponent("/batches/" + batch.id)
                }
              >
                Log in to pre-order
              </Link>
            </Button>
          ) : user.role !== "buyer" ? (
            <p className="mt-5 text-sm text-muted-foreground">
              Only a buyer account can pre-order harvests.
            </p>
          ) : !checkout ? (
            <Button
              disabled={!valid}
              className="mt-6 w-full"
              onClick={() => setCheckout(true)}
            >
              Continue to delivery
            </Button>
          ) : (
            <form className="mt-6 space-y-4" onSubmit={createOrder}>
              <p className="rounded-xl bg-muted p-3 text-sm">
                Demo only. Use sample delivery information. No payment will be
                collected.
              </p>
              <label className="block space-y-2 text-sm font-medium">
                Delivery district
                <select
                  value={district}
                  onChange={(event) => setDistrict(event.target.value)}
                  className="h-11 w-full rounded-xl border border-border bg-background px-3"
                >
                  {districts.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>
              <label className="block space-y-2 text-sm font-medium">
                Sample address
                <Input
                  required
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                />
              </label>
              {error && (
                <p role="alert" className="text-sm text-red-700">
                  {error}
                </p>
              )}
              <Button disabled={!valid} type="submit" className="w-full">
                Save demo pre-order
              </Button>
              <Button
                variant="ghost"
                type="button"
                className="w-full"
                onClick={() => setCheckout(false)}
              >
                Cancel
              </Button>
            </form>
          )}
          <p className="mt-3 text-center text-xs text-muted-foreground">
            SSLCommerz is not connected. Bookings and payments are browser-local
            simulations only.
          </p>
        </>
      )}
    </section>
  );
}

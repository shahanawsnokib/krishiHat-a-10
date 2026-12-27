"use client";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  ShieldCheck,
  Sprout,
} from "lucide-react";
import { Photo } from "@/components/photo";
import { SandboxCheckout } from "@/components/sandbox-checkout";
import type { DemoBatch } from "@/types/demo";
import { DemoOrderEstimate } from "@/components/demo-order-estimate";
import { formatHarvestDate } from "@/lib/harvest-data";
import { useDemo } from "@/lib/demo-store";
import { batchLabel } from "@/lib/demo-logic";
export function BatchDetails({ id, serverBatch }: { id: string; serverBatch?: DemoBatch }) {
  // The dynamic route gives us the ID, and the demo store supplies the batch.
  // Wait for hydration before assuming a browser-local batch does not exist.
  const { state, hydrated } = useDemo();
  const batch = serverBatch ?? state.batches.find((item) => item.id === id);
  if (!batch)
    return (
      <section className="site-container py-20 text-center">
        <h1 className="display-type text-3xl font-bold">
          {hydrated ? "This batch was not found" : "Loading harvest…"}
        </h1>
        <Link
          className="mt-5 inline-block text-primary underline"
          href="/batches"
        >
          Browse harvests
        </Link>
      </section>
    );
  return (
    <section className="site-container py-6 sm:py-10">
      <Link
        href="/batches"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-primary"
      >
        <ArrowLeft className="size-4" /> Back to harvests
      </Link>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-8">
        <Photo
          src={batch.image}
          alt={batch.crop + " illustrative photo"}
          className="aspect-[4/3] rounded-3xl"
          priority
        />
        <div className="min-w-0 wrap-anywhere">
          <div className="mb-3 flex flex-wrap gap-2 text-sm font-semibold text-primary">
            <span>{batch.category}</span>
            <span>·</span>
            <span>{batchLabel(batch)}</span>
          </div>
          <h1 className="display-type text-4xl font-bold md:text-5xl">
            {batch.title}
          </h1>
          <p className="mt-4 leading-7 text-muted-foreground">
            {batch.description}
          </p>
          <dl className="my-6 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-muted p-4">
              <MapPin className="mb-2 size-5 text-primary" />
              <dt className="text-xs text-muted-foreground">District</dt>
              <dd className="mt-1 font-semibold">{batch.district}</dd>
            </div>
            <div className="rounded-xl bg-muted p-4">
              <CalendarDays className="mb-2 size-5 text-primary" />
              <dt className="text-xs text-muted-foreground">Harvest date</dt>
              <dd className="mt-1 font-semibold">
                {formatHarvestDate(batch.harvestDate)}
              </dd>
            </div>
            <div className="rounded-xl bg-muted p-4">
              <Sprout className="mb-2 size-5 text-primary" />
              <dt className="text-xs text-muted-foreground">Total harvest</dt>
              <dd className="mt-1 font-semibold">
                {batch.totalKg.toLocaleString()} kg
              </dd>
            </div>
            <div className="rounded-xl bg-muted p-4">
              <ShieldCheck className="mb-2 size-5 text-primary" />
              <dt className="text-xs text-muted-foreground">Farmer group</dt>
              <dd className="mt-1 font-semibold">{batch.operator}</dd>
            </div>
          </dl>
          {serverBatch ? <SandboxCheckout key={batch.id} batch={batch} /> : <DemoOrderEstimate key={batch.id} batch={batch} />}
        </div>
      </div>
    </section>
  );
}

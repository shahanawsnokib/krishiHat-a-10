"use client";
import { useDemo } from "@/lib/demo-store";
import { HarvestCard } from "@/components/harvest-card";
export function FeaturedHarvests() {
  const { state } = useDemo();
  const featured = state.batches
    .filter(
      (batch) => batch.status === "Open" && batch.bookedKg < batch.totalKg,
    )
    .slice(0, 3);
  return featured.length ? (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {featured.map((batch) => (
        <HarvestCard key={batch.id} batch={batch} />
      ))}
    </div>
  ) : (
    <p className="rounded-2xl border border-border bg-card p-8 text-muted-foreground">
      No harvests are currently available.
    </p>
  );
}

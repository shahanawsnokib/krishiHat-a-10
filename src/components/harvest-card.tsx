import Link from "next/link";
import { ArrowUpRight, CalendarDays, MapPin, ShieldCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Photo } from "@/components/photo";
import { formatHarvestDate } from "@/lib/harvest-data";
import { formatPrice } from "@/lib/utils";
import type { DemoBatch } from "@/types/demo";
import { availableKg, batchLabel } from "@/lib/demo-logic";

export function HarvestCard({ batch }: { batch: DemoBatch }) {
  const available = availableKg(batch);
  const percent = Math.min(
    100,
    Math.round((batch.bookedKg / batch.totalKg) * 100),
  );
  return (
    <Card className="group flex min-w-0 flex-col transition-shadow hover:shadow-lg hover:shadow-[#28583e]/8">
      <Link href={"/batches/" + batch.id} className="relative block">
        <Photo
          src={batch.image}
          alt={batch.crop + " illustrative photo"}
          className="aspect-[16/10]"
        />
        <div className="absolute inset-x-3 top-3 flex flex-wrap items-start justify-between gap-2">
        <span className="rounded-full bg-white/95 px-2.5 py-1.5 text-xs font-bold text-primary">
          {batch.category}
        </span>
        <span className="rounded-full bg-primary px-2.5 py-1.5 text-xs font-semibold text-white">
          {batchLabel(batch) === "Open" ? "Pre-order open" : batchLabel(batch)}
        </span>
        </div>
      </Link>
      <CardContent className="flex flex-1 flex-col gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck className="size-4 shrink-0 text-primary" />
            <span className="min-w-0 wrap-anywhere">{batch.operator}</span>
          </div>
          <h3 className="mt-2 wrap-anywhere text-lg font-bold leading-tight">
            <Link href={"/batches/" + batch.id}>{batch.title}</Link>
          </h3>
        </div>
        <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <MapPin className="size-4" />
            {batch.district}
          </span>
          <span className="flex items-center gap-1">
            <CalendarDays className="size-4" />
            {formatHarvestDate(batch.harvestDate)}
          </span>
        </div>
        <div className="mt-auto">
          <div className="flex flex-wrap justify-between gap-1 text-xs text-muted-foreground">
            <span>{batch.bookedKg.toLocaleString()} kg booked</span>
            <span className="font-medium text-primary">
              {available.toLocaleString()} kg left
            </span>
          </div>
          <div
            className="mt-2 h-2 overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-label="Harvest booked"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
          >
            <div
              className="h-full rounded-full bg-[#77a35f]"
              style={{ width: percent + "%" }}
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <p>
            <span className="text-2xl font-bold tracking-tight text-primary">
              {formatPrice(batch.pricePerKg)}
            </span>
            <span className="text-xs text-muted-foreground"> / kg</span>
          </p>
          <Button asChild size="sm" variant="outline">
            <Link href={"/batches/" + batch.id}>
              View batch <ArrowUpRight className="size-4" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

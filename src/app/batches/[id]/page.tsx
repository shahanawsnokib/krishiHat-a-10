import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, MapPin, ShieldCheck, Sprout } from "lucide-react";
import { Photo } from "@/components/photo";
import { OrderEstimate } from "@/components/order-estimate";
import { formatHarvestDate, harvests } from "@/lib/harvest-data";

export default async function BatchDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const batch = harvests.find(item => item.id === id);
  if (!batch) notFound();
  return <section className="site-container py-10">
    <Link href="/batches" className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-primary"><ArrowLeft className="size-4" /> Back to harvests</Link>
    <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
      <Photo src={batch.image} alt={batch.crop + " illustrative photo"} className="aspect-[4/3] rounded-3xl" priority />
      <div><p className="mb-3 text-sm font-semibold text-primary">{batch.category}</p><h1 className="display-type text-4xl font-bold md:text-5xl">{batch.title}</h1><p className="mt-4 leading-7 text-muted-foreground">{batch.description}</p>
        <dl className="my-6 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-muted p-4"><MapPin className="mb-2 size-5 text-primary" /><dt className="text-xs text-muted-foreground">District</dt><dd className="mt-1 font-semibold">{batch.district}</dd></div>
          <div className="rounded-xl bg-muted p-4"><CalendarDays className="mb-2 size-5 text-primary" /><dt className="text-xs text-muted-foreground">Harvest date</dt><dd className="mt-1 font-semibold">{formatHarvestDate(batch.harvestDate)}</dd></div>
          <div className="rounded-xl bg-muted p-4"><Sprout className="mb-2 size-5 text-primary" /><dt className="text-xs text-muted-foreground">Total harvest</dt><dd className="mt-1 font-semibold">{batch.totalKg.toLocaleString()} kg</dd></div>
          <div className="rounded-xl bg-muted p-4"><ShieldCheck className="mb-2 size-5 text-primary" /><dt className="text-xs text-muted-foreground">Farmer group</dt><dd className="mt-1 font-semibold">{batch.operator}</dd></div>
        </dl>
        <OrderEstimate batch={batch} />
      </div>
    </div>
  </section>;
}

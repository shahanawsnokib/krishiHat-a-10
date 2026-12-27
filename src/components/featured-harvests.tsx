import { HarvestCard } from "@/components/harvest-card";
import { Reveal } from "@/components/reveal";
import { readServerBatches } from "@/lib/server-batches";

export async function FeaturedHarvests() {
  const featured = await readServerBatches().catch(() => []);
  return featured.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
    {featured.map(batch => <Reveal className="flex" key={batch.id}><HarvestCard batch={batch} /></Reveal>)}
  </div> : <p className="rounded-2xl border border-border bg-card p-8 text-muted-foreground">No upcoming harvests are currently available.</p>;
}

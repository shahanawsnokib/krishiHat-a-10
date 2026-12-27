import { readServerBatches } from "@/lib/server-batches";
import { HarvestCard } from "@/components/harvest-card";
import { HarvestCatalog } from "@/components/harvest-catalog";

export const metadata = { title: "Harvest batches" };

export default async function BatchesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const { q } = await searchParams;
  const serverBatches = await readServerBatches();
  return (
    <section className="site-container py-12">
      <h1 className="display-type text-4xl font-bold md:text-5xl">
        Find your next harvest
      </h1>
      <p className="mb-8 mt-3 max-w-2xl text-muted-foreground">
        Explore upcoming crops, compare harvest dates and choose a batch from a
        verified farmer group.
      </p>
      {serverBatches.length > 0 && <section className="mb-10 space-y-4">
        <h2 className="text-2xl font-bold">Harvests available for sandbox ordering</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {serverBatches.map(batch => <HarvestCard key={batch.id} batch={batch} />)}
        </div>
      </section>}
      <h2 className="mb-4 text-xl font-bold">Sample harvest catalog</h2>
      <HarvestCatalog
        key={Array.isArray(q) ? q[0] : (q ?? "")}
        initialQuery={Array.isArray(q) ? (q[0] ?? "") : (q ?? "")}
      />
    </section>
  );
}

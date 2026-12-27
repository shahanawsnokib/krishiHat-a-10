import { HarvestCatalog } from "@/components/harvest-catalog";

export const metadata = { title: "Harvest batches" };

export default async function BatchesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const { q } = await searchParams;
  return (
    <section className="site-container py-12">
      <h1 className="display-type text-4xl font-bold md:text-5xl">
        Find your next harvest
      </h1>
      <p className="mb-8 mt-3 max-w-2xl text-muted-foreground">
        Explore upcoming crops, compare harvest dates and choose a batch from a
        verified farmer group.
      </p>
      <HarvestCatalog
        key={Array.isArray(q) ? q[0] : (q ?? "")}
        initialQuery={Array.isArray(q) ? (q[0] ?? "") : (q ?? "")}
      />
    </section>
  );
}

import Link from "next/link";
import { readBatchPage } from "@/lib/server-batches";
import { HarvestCard } from "@/components/harvest-card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { districts } from "@/lib/demo-data";

export const metadata = { title: "Harvest batches" };

const categories = ["Fruit", "Vegetable", "Rice & Grain", "Fish", "Honey & Dairy", "Spice"];
const selectClass = "h-11 w-full min-w-0 rounded-lg border border-border bg-background px-3 text-base sm:text-sm";
const pageControl = "inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-card px-3 text-sm font-semibold hover:bg-muted";

export default async function BatchesPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const values = await searchParams;
  const first = (key: string) => typeof values[key] === "string" ? values[key] : undefined;
  const filters = new URLSearchParams({ limit: "9" });
  for (const key of ["search", "category", "district", "sort", "page"]) {
    const value = first(key) || (key === "search" ? first("q") : undefined);
    if (value) filters.set(key, value);
  }
  const result = await readBatchPage(filters).catch(() => null);
  const pageLink = (page: number) => {
    const query = new URLSearchParams(filters);
    query.delete("limit");
    query.set("page", String(page));
    return "/batches?" + query.toString();
  };
  const pageCount = result?.totalPages || 0;
  const currentPage = result?.page || 1;
  const pageNumbers = [...new Set([1, currentPage - 1, currentPage, currentPage + 1, pageCount])]
    .filter(page => page >= 1 && page <= pageCount).sort((a, b) => a - b);

  return <section className="site-container py-8 sm:py-12">
    <h1 className="display-type text-3xl font-bold sm:text-4xl md:text-5xl">Find your next harvest</h1>
    <form action="/batches" className="my-7 grid gap-3 rounded-2xl border border-border bg-card p-4 sm:grid-cols-2 lg:grid-cols-5">
      <label className="grid gap-1 text-sm">Search<Input name="search" defaultValue={filters.get("search") || ""} maxLength={80} placeholder="Title or crop name" /></label>
      <label className="grid gap-1 text-sm">Category<select name="category" defaultValue={filters.get("category") || ""} className={selectClass}>
        <option value="">All categories</option>{categories.map(value => <option key={value}>{value}</option>)}
      </select></label>
      <label className="grid gap-1 text-sm">District<select name="district" defaultValue={filters.get("district") || ""} className={selectClass}>
        <option value="">All districts</option>{districts.map(value => <option key={value}>{value}</option>)}
      </select></label>
      <label className="grid gap-1 text-sm">Sort<select name="sort" defaultValue={filters.get("sort") || "latest"} className={selectClass}>
        <option value="latest">Latest listings</option><option value="price-asc">Price low to high</option><option value="price-desc">Price high to low</option><option value="harvest-asc">Harvest date soonest</option>
      </select></label>
      <Button className="self-end" type="submit">Apply filters</Button>
    </form>
    {!result ? <p role="alert">Harvests are temporarily unavailable.</p> : result.batches.length
      ? <><p className="mb-4 text-sm text-muted-foreground">{result.total} harvests</p>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{result.batches.map(batch => <HarvestCard key={batch.id} batch={batch} />)}</div></>
      : <p>No harvests match your search. <Link className="underline" href="/batches">Clear filters</Link></p>}
    {pageCount > 1 && <nav aria-label="Harvest pages" className="mt-8 flex flex-wrap justify-center gap-3">
      {currentPage > 1 && <Link className={pageControl} href={pageLink(currentPage - 1)}>Previous</Link>}
      {pageNumbers.map(page => <Link key={page} aria-current={page === currentPage ? "page" : undefined} className={pageControl + (page === currentPage ? " border-primary text-primary" : "")} href={pageLink(page)}>{page}</Link>)}
      {currentPage < pageCount && <Link className={pageControl} href={pageLink(currentPage + 1)}>Next</Link>}
    </nav>}
  </section>;
}

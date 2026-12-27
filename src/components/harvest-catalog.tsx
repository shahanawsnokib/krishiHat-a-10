"use client";

// The catalog reads sample batches from the shared demo store. Search, filter and
// pagination run in the browser so the frontend can be tested without an API.

import { useState } from "react";
import { Search, Sprout } from "lucide-react";
import { HarvestCard } from "@/components/harvest-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDemo } from "@/lib/demo-store";

const selectClass =
  "h-11 rounded-xl border border-border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/40";
const pageSize = 6;

export function HarvestCatalog({ initialQuery }: { initialQuery: string }) {
  const { state } = useDemo();
  const harvests = state.batches.filter((batch) => batch.status === "Open");
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState("");
  const [district, setDistrict] = useState("");
  const [sort, setSort] = useState("date");
  const [page, setPage] = useState(1);
  const categories = [
    ...new Set(harvests.map((batch) => batch.category)),
  ].sort();
  const districts = [
    ...new Set(harvests.map((batch) => batch.district)),
  ].sort();
  const terms = query.trim().toLowerCase();
  const filtered = harvests
    .filter(
      (batch) =>
        (!terms ||
          [
            batch.title,
            batch.crop,
            batch.operator,
            batch.district,
            batch.category,
          ]
            .join(" ")
            .toLowerCase()
            .includes(terms)) &&
        (!category || category === batch.category) &&
        (!district || district === batch.district),
    )
    .sort((a, b) =>
      sort === "low"
        ? a.pricePerKg - b.pricePerKg
        : sort === "high"
          ? b.pricePerKg - a.pricePerKg
          : a.harvestDate.localeCompare(b.harvestDate),
    );
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));

  function reset() {
    setQuery("");
    setCategory("");
    setDistrict("");
    setSort("date");
    setPage(1);
  }

  return (
    <div>
      <div className="grid gap-3 rounded-2xl border border-border bg-card p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <label className="flex flex-col gap-2 text-sm font-medium">
          Search harvests
          <div className="relative">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              value={query}
              placeholder="Crop, location or farmer group"
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
            />
          </div>
        </label>
        <label className="flex flex-col gap-2 text-sm font-medium">
          Category
          <select
            className={selectClass}
            value={category}
            onChange={(event) => {
              setCategory(event.target.value);
              setPage(1);
            }}
          >
            <option value="">All categories</option>
            {categories.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-2 text-sm font-medium">
          District
          <select
            className={selectClass}
            value={district}
            onChange={(event) => {
              setDistrict(event.target.value);
              setPage(1);
            }}
          >
            <option value="">All districts</option>
            {districts.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-2 text-sm font-medium">
          Sort by
          <select
            className={selectClass}
            value={sort}
            onChange={(event) => {
              setSort(event.target.value);
              setPage(1);
            }}
          >
            <option value="date">Harvest date</option>
            <option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option>
          </select>
        </label>
      </div>
      <div className="my-6 flex items-center justify-between">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {filtered.length} harvest{" "}
          {filtered.length === 1 ? "batch" : "batches"} found
        </p>
        <Button variant="ghost" size="sm" onClick={reset}>
          Reset filters
        </Button>
      </div>
      {filtered.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered
            .slice((page - 1) * pageSize, page * pageSize)
            .map((batch) => (
              <HarvestCard key={batch.id} batch={batch} />
            ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-card py-16 text-center">
          <Sprout className="mx-auto size-10 text-primary" />
          <h2 className="mt-4 text-lg font-bold">
            No harvests match your search
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Try another crop or clear your filters.
          </p>
          <Button className="mt-4" onClick={reset}>
            Show all harvests
          </Button>
        </div>
      )}
      {pageCount > 1 && (
        <div className="mt-10 flex justify-center gap-3">
          <Button
            variant="outline"
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </Button>
          <span className="self-center text-sm">
            Page {page} of {pageCount}
          </span>
          <Button
            variant="outline"
            disabled={page === pageCount}
            onClick={() => setPage(page + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}

"use client";
import Link from "next/link";
import {
  Apple,
  Wheat,
  Carrot,
  Fish,
  Droplets,
  Flame,
  ArrowUpRight,
} from "lucide-react";
import { useDemo } from "@/lib/demo-store";
import { categories } from "@/lib/harvest-data";
const icons = [Apple, Wheat, Carrot, Fish, Droplets, Flame];
export function CropCategories() {
  const { state } = useDemo();
  return (
    <section className="site-container py-12">
      <div className="mb-6">
        <h2 className="display-type text-3xl font-bold md:text-4xl">
          Explore by crop category
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Find seasonal produce by what you love to cook and eat.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {categories.map((category, index) => {
          const Icon = icons[index];
          const count = state.batches.filter(
            (batch) =>
              batch.category === category &&
              batch.status === "Open" &&
              batch.bookedKg < batch.totalKg,
          ).length;
          return (
            <Link
              key={category}
              href={"/batches?q=" + encodeURIComponent(category)}
              className="group rounded-2xl border border-border bg-card p-4 hover:border-primary"
            >
              <div className="flex justify-between">
                <div className="grid size-11 place-items-center rounded-xl bg-muted text-primary">
                  <Icon className="size-6" />
                </div>
                <ArrowUpRight className="size-4 text-muted-foreground group-hover:text-primary" />
              </div>
              <p className="mt-4 font-semibold">{category}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {count} available {count === 1 ? "batch" : "batches"}
              </p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

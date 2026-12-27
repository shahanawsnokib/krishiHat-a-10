import Link from "next/link";
import { Sprout, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="site-container py-20 text-center">
      <div aria-hidden="true" className="relative mx-auto mb-8 grid h-36 w-56 place-items-center overflow-hidden rounded-3xl bg-emerald-50 text-emerald-800">
        <Sun className="absolute right-8 top-4 size-10 text-amber-500" />
        <div className="absolute -bottom-7 -left-10 h-20 w-60 -rotate-12 rounded-full bg-emerald-200" />
        <div className="absolute -bottom-8 -right-9 h-24 w-56 rotate-12 rounded-full bg-emerald-300" />
        <Sprout className="relative mt-7 size-16" strokeWidth={1.5} />
      </div>
      <h1 className="display-type text-4xl font-bold">
        This page is not available
      </h1>
      <p className="mt-3 text-muted-foreground">
        Return home to browse current harvests and find another batch.
      </p>
      <Button asChild className="mt-6">
        <Link href="/">Back to Home</Link>
      </Button>
    </section>
  );
}

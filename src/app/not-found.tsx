import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="site-container py-20 text-center">
      <h1 className="display-type text-4xl font-bold">
        This page is not available
      </h1>
      <p className="mt-3 text-muted-foreground">
        Browse the current harvests to find another batch.
      </p>
      <Button asChild className="mt-6">
        <Link href="/batches">Browse harvests</Link>
      </Button>
    </section>
  );
}

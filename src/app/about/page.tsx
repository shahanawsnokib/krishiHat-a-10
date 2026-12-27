import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <section className="site-container py-14">
      <div className="max-w-3xl">
        <h1 className="display-type text-4xl font-bold md:text-5xl">
          A shorter journey from farm to home
        </h1>
        <p className="mt-6 text-lg leading-8 text-muted-foreground">
          KrishiHaat connects Bangladeshi farmer groups directly with city
          buyers. Instead of waiting for produce to pass through several hands,
          households can reserve a share of an upcoming harvest in advance.
        </p>
        <h2 className="mt-10 text-2xl font-bold">How it works</h2>
        <ol className="mt-4 list-decimal space-y-4 pl-6 leading-7 text-muted-foreground">
          <li>
            Farmer groups register and are verified before publishing harvests.
          </li>
          <li>
            Buyers select a crop, review its harvest date and reserve kilograms.
          </li>
          <li>
            Once payment is validated, the confirmed order reserves inventory.
          </li>
          <li>
            Farmers dispatch produce after harvesting and buyers track delivery.
          </li>
        </ol>
        <Button asChild className="mt-8">
          <Link href="/batches">Explore harvests</Link>
        </Button>
      </div>
    </section>
  );
}

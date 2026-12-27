import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Handshake,
  Search,
  ShieldCheck,
  Truck,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Photo } from "@/components/photo";
import { FeaturedHarvests } from "@/components/featured-harvests";
import { Reveal } from "@/components/reveal";
import { CropCategories } from "@/components/crop-categories";

const steps = [
  {
    icon: Search,
    title: "Find your harvest",
    description: "Choose a crop, farmer group and upcoming harvest date.",
  },
  {
    icon: CalendarDays,
    title: "Reserve your share",
    description:
      "Choose how many kilograms you need and pre-order before harvest.",
  },
  { icon: ShieldCheck, title: "Pay securely", description: "Complete checkout through SSLCommerz sandbox." },
  {
    icon: Truck,
    title: "Receive it fresh",
    description:
      "Your produce is harvested, packed and delivered to your home.",
  },
];

export default function HomePage() {
  return (
    <>
      <section className="site-container pt-5 sm:pt-8 md:pt-12">
        <Reveal className="grid overflow-hidden rounded-3xl bg-[#244d36] text-white md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
          <div className="flex min-w-0 flex-col justify-center px-5 py-8 sm:px-9 sm:py-12 md:px-8 lg:px-12 lg:py-16">
            <p className="mb-5 flex items-center gap-2 text-sm font-medium text-[#dfedc7]">
              <span className="size-2 rounded-full bg-accent" /> From
              Bangladeshi farms
            </p>
            <h1 className="display-type max-w-xl text-[clamp(2rem,5.5vw,4.6rem)] font-bold leading-[1.04]">
              Fresh from the farm.{" "}
              <span className="text-accent">Yours before harvest.</span>
            </h1>
            <p className="mt-6 max-w-md text-base leading-7 text-white/75">
              Book seasonal produce directly from farmer groups. A fairer price
              for farmers, a fresher harvest for your home.
            </p>
            <div className="mt-7 grid gap-3 min-[440px]:flex min-[440px]:flex-wrap">
              <Button asChild variant="accent" size="lg">
                <Link href="/batches">
                  Explore harvests <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Link
                href="/register?role=operator"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/30 px-5 py-3 text-center text-sm font-semibold hover:bg-white/10"
              >
                Sell your harvest
              </Link>
            </div>
          </div>
          <div className="relative min-h-52 sm:min-h-72 md:min-h-96">
            <Photo
              priority
              src="https://www.tbsnews.net/sites/default/files/styles/amp_metadata_content_image_min_696px_wide/public/images/2021/08/06/paddy_field.jpg"
              alt="A farmer working in a green paddy field in Bangladesh"
              className="absolute inset-0 h-full"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/45 to-transparent" />
            <div className="absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-2xl bg-white/95 p-3 text-foreground sm:inset-x-auto sm:right-6 sm:bottom-6 sm:max-w-64 sm:p-4">
              <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-muted text-primary">
                <Handshake className="size-6" />
              </div>
              <div>
                <p className="text-sm font-bold">Know where food grows</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Directly from farmer groups
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
      <section className="site-container -mt-0">
        <form
          action="/batches"
          className="mt-5 grid gap-2 rounded-2xl border border-border bg-card p-2 sm:mt-7 sm:flex sm:max-w-[660px]"
        >
          <div className="relative min-w-0 flex-1">
            <Search className="absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
            <Input
              name="q"
              aria-label="Search for harvests"
              placeholder="Search mango, rice, district..."
              className="border-0 pl-10"
            />
          </div>
          <Button type="submit">Search harvests</Button>
        </form>
      </section>
      <section className="site-container py-14 md:py-20">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-primary">
              Pre-order today
            </p>
            <h2 className="display-type mt-2 text-3xl font-bold md:text-4xl">
              Upcoming harvests
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Choose your share before these batches are harvested.
            </p>
          </div>
          <Button asChild variant="outline">
            <Link href="/batches">
              All harvests <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
        <FeaturedHarvests />
      </section>
      <CropCategories />
      <section className="border-y border-border bg-muted/60 py-12">
        <div className="site-container">
          <h2 className="display-type text-center text-3xl font-bold md:text-4xl">
            From field to doorstep
          </h2>
          <div className="mt-7 grid gap-4 sm:mt-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {steps.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="rounded-2xl border border-border bg-background p-6"
              >
                <Icon className="mb-4 size-8 text-primary" />
                <h3 className="text-lg font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="site-container pt-14">
        <div className="flex flex-col justify-between gap-5 rounded-3xl border border-border bg-card p-5 sm:p-7 md:flex-row md:items-center lg:p-9">
          <div className="flex items-start gap-4">
            <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-muted text-primary">
              <Sparkles />
            </div>
            <div>
              <h2 className="display-type text-3xl font-bold">
                Not sure what to reserve?
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
                Tell the harvest assistant your preferred crop, quantity and
                budget to discover matching open harvests.
              </p>
            </div>
          </div>
          <Button asChild variant="outline">
            <Link href="/ai-assistant">
              Try harvest assistant <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </section>
      <section className="site-container pt-14">
        <div className="flex flex-col justify-between gap-5 rounded-3xl bg-[#f1e5ca] p-5 sm:p-7 md:flex-row md:items-center lg:p-10">
          <div>
            <ShieldCheck className="mb-3 size-8 text-primary" />
            <h2 className="display-type text-3xl font-bold">
              Grow something worth sharing?
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
              Join KrishiHaat as a farmer group, get verified, and take bookings
              for your upcoming harvest.
            </p>
          </div>
          <Button asChild size="lg">
            <Link href="/register?role=operator">
              Become an operator <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </section>
    </>
  );
}

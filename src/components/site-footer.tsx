import Link from "next/link";
import { Brand } from "@/components/site-header";

const categories = ["Fruit", "Rice & Grain", "Vegetable", "Fish", "Honey & Dairy", "Spice"];

export function SiteFooter() {
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
  const phone = process.env.NEXT_PUBLIC_CONTACT_PHONE;
  const address = process.env.NEXT_PUBLIC_CONTACT_ADDRESS || "Dhaka, Bangladesh";
  const facebook = process.env.NEXT_PUBLIC_FACEBOOK_URL;
  const x = process.env.NEXT_PUBLIC_X_URL;

  return (
    <footer className="mt-16 border-t border-border bg-muted">
      <div className="site-container grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <div>
          <Brand />
          <p className="mt-4 max-w-sm text-sm leading-6 text-muted-foreground">
            Connecting Bangladeshi farmer groups with households through fresh,
            traceable, pre-ordered harvests.
          </p>
        </div>
        <div className="flex flex-col gap-3 text-sm">
          <h2 className="font-bold">Explore</h2>
          <Link href="/batches">Browse harvests</Link>
          <Link href="/ai-assistant">Crop assistant</Link>
          <Link href="/about">How it works</Link>
          <Link href="/login">Log in</Link>
          <Link href="/register?role=operator">Join as a farmer group</Link>
        </div>
        <div className="flex flex-col gap-3 text-sm">
          <h2 className="font-bold">Crop categories</h2>
          {categories.map((category) => (
            <Link key={category} href={{ pathname: "/batches", query: { category } }}>{category}</Link>
          ))}
        </div>
        <div className="flex flex-col gap-3 text-sm">
          <h2 className="font-bold">Contact</h2>
          <address className="grid gap-2 not-italic">
            {email && <a className="break-all hover:underline" href={`mailto:${email}`}>{email}</a>}
            {!email && <span>support@krishihaat.example (sample)</span>}
            {phone && <a className="hover:underline" href={`tel:${phone.replace(/[^+\d]/g, "")}`}>{phone}</a>}
            {!phone && <span>+880 1XXX-XXXXXX (sample)</span>}
            <span>{address}</span>
          </address>
            <div className="flex flex-wrap items-center gap-4">
              <a className="hover:underline" href={facebook || "https://www.facebook.com/"}>Facebook{!facebook && " (sample)"}</a>
              <a href={x || "https://x.com/"} aria-label={x ? "KrishiHaat on X" : "X (sample)"} className="flex items-center gap-1 hover:text-primary">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                  <path d="M18.9 2H22l-6.8 7.8L23.2 22H17l-4.9-7.4L5.7 22H2.5l7.3-8.4L2 2h6.4l4.4 6.7L18.9 2Zm-1.1 18h1.7L7.4 4H5.6l12.2 16Z" />
                </svg>
                {!x && <span>(sample)</span>}
              </a>
            </div>
        </div>
      </div>
      <div className="site-container border-t border-border py-5 text-xs text-muted-foreground">
        © {new Date().getFullYear()} KrishiHaat. Bangladesh.
      </div>
    </footer>
  );
}

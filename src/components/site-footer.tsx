import Link from "next/link";
import { Brand } from "@/components/site-header";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border bg-muted">
      <div className="site-container grid gap-8 py-12 md:grid-cols-[2fr_1fr_1fr]">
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
        </div>
        <div className="flex flex-col gap-3 text-sm">
          <h2 className="font-bold">Your account</h2>
          <Link href="/login">Log in</Link>
          <Link href="/register?role=operator">Join as a farmer group</Link>
          <p>Dhaka, Bangladesh</p>
          <Link href="/batches?category=Fruit">Fruit harvests</Link>
          <Link href="/batches?category=Rice+%26+Grain">Rice and grain</Link>
        </div>
      </div>
      <div className="site-container border-t border-border py-5 text-xs text-muted-foreground">
        © {new Date().getFullYear()} KrishiHaat. Bangladesh.
      </div>
    </footer>
  );
}

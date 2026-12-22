"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, Sprout, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const links = [{ href: "/", label: "Home" }, { href: "/batches", label: "Harvests" }, { href: "/about", label: "About us" }];

export function Brand() {
  return (
    <Link href="/" aria-label="KrishiHaat home" className="flex items-center gap-2.5">
      <span className="grid size-10 place-items-center rounded-xl bg-primary text-white"><Sprout className="size-6" /></span>
      <span className="text-xl font-bold tracking-tight">Krishi<span className="text-[#608b59]">Haat</span></span>
    </Link>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const active = (href: string) => href === "/" ? pathname === "/" : pathname.startsWith(href);
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
      <div className="site-container flex h-[76px] items-center justify-between gap-5">
        <Brand />
        <nav aria-label="Main navigation" className="hidden items-center gap-8 md:flex">
          {links.map(link => <Link key={link.href} href={link.href} aria-current={active(link.href) ? "page" : undefined} className={cn("text-sm font-medium text-muted-foreground hover:text-primary", active(link.href) && "font-semibold text-primary")}>{link.label}</Link>)}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          <Button asChild variant="ghost"><Link href="/login">Log in</Link></Button>
          <Button asChild><Link href="/register">Get started <ArrowUpRight className="size-4" /></Link></Button>
        </div>
        <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-controls="mobile-navigation" aria-label={menuOpen ? "Close navigation" : "Open navigation"}>{menuOpen ? <X /> : <Menu />}</Button>
      </div>
      {menuOpen && <nav id="mobile-navigation" aria-label="Mobile navigation" className="site-container flex flex-col gap-2 border-t border-border py-4 md:hidden">
        {links.map(link => <Link onClick={() => setMenuOpen(false)} key={link.href} href={link.href} className={cn("rounded-xl px-3 py-2 text-sm", active(link.href) && "bg-muted font-semibold")}>{link.label}</Link>)}
        <Button asChild variant="outline"><Link onClick={() => setMenuOpen(false)} href="/login">Log in</Link></Button>
        <Button asChild><Link onClick={() => setMenuOpen(false)} href="/register">Get started</Link></Button>
      </nav>}
    </header>
  );
}

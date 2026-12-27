"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, Sprout, X, LayoutDashboard } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ProfileAvatar } from "@/components/profile-avatar";
import { cn } from "@/lib/utils";
import { signOut } from "@/lib/auth-client";
import { useDemo } from "@/lib/demo-store";
import { dashboardPath } from "@/lib/demo-logic";

const links = [
  { href: "/", label: "Home" },
  { href: "/batches", label: "Harvests" },
  { href: "/ai-assistant", label: "Crop assistant" },
  { href: "/about", label: "About us" },
];

export function Brand() {
  return (
    <Link
      href="/"
      aria-label="KrishiHaat home"
      className="flex min-w-0 items-center gap-2 sm:gap-2.5"
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary text-white sm:size-10">
        <Sprout className="size-6" />
      </span>
      <span className="text-lg font-bold tracking-tight sm:text-xl">
        Krishi<span className="text-[#608b59]">Haat</span>
      </span>
    </Link>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const { user } = useDemo();
  const [logoutError, setLogoutError] = useState(false);
  async function logOut() {
    try {
      const result = await signOut();
      if (result.error) throw new Error("Logout failed");
      setMenuOpen(false);
      toast.success("Signed out.");
    } catch {
      setLogoutError(true);
      toast.error("Could not log out. Try again.");
    }
  }
  const active = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);
  const accountMenu = user && (
    <details className="relative">
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-full focus-visible:outline-2 focus-visible:outline-primary" aria-label="Open account menu">
        <ProfileAvatar user={user} />
      </summary>
      <div className="absolute right-0 z-50 mt-2 grid w-48 gap-2 rounded-xl border border-border bg-background p-3 shadow-lg">
        <p className="wrap-anywhere text-sm font-semibold">{user.name}</p>
        <span className="w-fit rounded-full bg-muted px-2 py-1 text-xs capitalize">{user.role === "buyer" ? "User" : user.role}</span>
        <Button asChild variant="ghost" className="justify-start">
          <Link href={dashboardPath(user.role)}><LayoutDashboard className="size-4" /> Dashboard</Link>
        </Button>
        <Button variant="ghost" className="justify-start" onClick={logOut}>Log out</Button>
      </div>
    </details>
  );
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
      <div className="site-container flex h-16 items-center justify-between gap-2 sm:h-[76px] sm:gap-5">
        <Brand />
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-8 lg:flex"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active(link.href) ? "page" : undefined}
              className={cn(
                "text-sm font-medium text-muted-foreground hover:text-primary",
                active(link.href) && "font-semibold text-primary",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          {user ? (
            accountMenu
          ) : (
            <>
              <Button asChild variant="ghost">
                <Link href="/login">Log in</Link>
              </Button>
              <Button asChild>
                <Link href="/register">
                  Get started <ArrowUpRight className="size-4" />
                </Link>
              </Button>
            </>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1 sm:gap-2 lg:hidden">
          {accountMenu}
          <Button
            variant="ghost"
            size="icon"
            className="size-11"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          >
            {menuOpen ? <X /> : <Menu />}
          </Button>
        </div>
      </div>
      {logoutError && <p className="site-container py-2 text-sm text-red-700" role="alert">Could not log out. Try again.</p>}
      {menuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="site-container flex max-h-[calc(100dvh-4rem)] flex-col gap-2 overflow-y-auto border-t border-border py-4 lg:hidden"
        >
          {links.map((link) => (
            <Link
              onClick={() => setMenuOpen(false)}
              key={link.href}
              href={link.href}
              className={cn(
                "flex min-h-11 shrink-0 items-center rounded-xl px-3 text-sm",
                active(link.href) && "bg-muted font-semibold",
              )}
            >
              {link.label}
            </Link>
          ))}
          {user ? (
            <>
              <Button asChild>
                <Link
                  href={dashboardPath(user.role)}
                  onClick={() => setMenuOpen(false)}
                >
                  Dashboard
                </Link>
              </Button>
              <Button
                variant="outline"
                onClick={logOut}
              >
                Log out
              </Button>
            </>
          ) : (
            <>
              <Button asChild variant="outline">
                <Link onClick={() => setMenuOpen(false)} href="/login">
                  Log in
                </Link>
              </Button>
              <Button asChild>
                <Link onClick={() => setMenuOpen(false)} href="/register">
                  Get started
                </Link>
              </Button>
            </>
          )}
        </nav>
      )}
    </header>
  );
}

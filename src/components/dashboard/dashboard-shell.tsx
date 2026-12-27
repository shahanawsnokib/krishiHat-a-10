"use client";

// The shared shell provides dashboard navigation and the signed-out view.
// The signed-in role determines dashboard navigation. Server routes enforce permissions.
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  LayoutDashboard,
  ShoppingBag,
  Wallet,
  UserRound,
  Sprout,
  Package,
  Users,
  CreditCard,
  PlusCircle,
  Menu,
  X,
  LogOut,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { Brand } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/auth-client";
import { useDemo, resetDemo } from "@/lib/demo-store";
import { cn } from "@/lib/utils";
import type { Role } from "@/types/demo";

const menus = {
  buyer: [
    { name: "Overview", path: "", icon: LayoutDashboard },
    { name: "My orders", path: "/orders", icon: ShoppingBag },
    { name: "Payment history", path: "/payments", icon: Wallet },
  ],
  operator: [
    { name: "Overview", path: "", icon: LayoutDashboard },
    { name: "My batches", path: "/batches", icon: Package },
    { name: "Create batch", path: "/batches/new", icon: PlusCircle },
  ],
  admin: [
    { name: "Overview", path: "", icon: LayoutDashboard },
    { name: "Manage crops", path: "/crops", icon: Sprout },
    { name: "Manage users", path: "/users", icon: Users },
    { name: "All batches", path: "/batches", icon: Package },
    { name: "Transactions", path: "/transactions", icon: CreditCard },
  ],
};

function roleTitle(role: Role) {
  return role === "operator"
    ? "Farmer workspace"
    : role === "admin"
      ? "Administration"
      : "Buyer workspace";
}
export function DashboardShell({ children }: { children: React.ReactNode }) {
  const { user, hydrated } = useDemo();
  const path = usePathname();
  const router = useRouter();
  const [mobile, setMobile] = useState(false);
  const [logoutError, setLogoutError] = useState(false);
  useEffect(() => {
    if (hydrated && !user) router.replace(`/login?next=${encodeURIComponent(path)}`);
  }, [hydrated, path, router, user]);
  if (!hydrated)
    return (
      <main className="grid min-h-screen place-items-center text-sm text-muted-foreground">
        Loading dashboard…
      </main>
    );
  if (!user)
    return (
      <main className="grid min-h-screen place-items-center p-5">
        <div className="max-w-sm text-center">
          <Brand />
          <h1 className="mt-8 text-2xl font-bold">Sign in to KrishiHaat</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Log in to open your dashboard.
          </p>
          <Button asChild className="mt-6">
            <Link href={`/login?next=${encodeURIComponent(path)}`}>Continue to login</Link>
          </Button>
        </div>
      </main>
    );
  const base = "/dashboard/" + user.role;
  async function logOut() {
    try {
      const result = await signOut();
      if (result.error) throw new Error("Logout failed");
      router.replace("/login");
    } catch {
      setLogoutError(true);
    }
  }
  const sidebar = (
    <>
      <div className="px-1">
        <Brand />
        <p className="mt-6 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {roleTitle(user.role)}
        </p>
      </div>
      <nav
        aria-label="Dashboard navigation"
        className="mt-4 flex flex-col gap-1"
      >
        {menus[user.role].map((item) => {
          const href = base + item.path;
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setMobile(false)}
              aria-current={path === href ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-muted-foreground hover:bg-muted hover:text-primary",
                path === href && "bg-[#e6efe3] font-semibold text-primary",
              )}
            >
              <item.icon className="size-5 shrink-0" />
              {item.name}
            </Link>
          );
        })}
        <Link
          href="/dashboard/profile"
          onClick={() => setMobile(false)}
          className={cn(
            "flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-muted-foreground hover:bg-muted",
            path === "/dashboard/profile" &&
              "bg-[#e6efe3] font-semibold text-primary",
          )}
        >
          <UserRound className="size-5" /> Profile
        </Link>
        <Link
          href="/ai-assistant"
          className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-muted-foreground hover:bg-muted"
        >
          <Sparkles className="size-5" /> Crop assistant
        </Link>
      </nav>
      <div className="mt-auto flex flex-col gap-1 border-t border-border pt-4">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-muted-foreground hover:bg-muted"
        >
          <ArrowLeft className="size-5" /> Back to website
        </Link>
        {logoutError && <p role="alert" className="text-sm text-red-700">Could not log out. Try again.</p>}
        <button
          onClick={logOut}
          className="flex items-center gap-3 rounded-xl px-3 py-3 text-left text-sm text-muted-foreground hover:bg-muted"
        >
          <LogOut className="size-5" /> Log out
        </button>
      </div>
    </>
  );
  return (
    <div className="min-h-screen bg-[#f4f6f0]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-border bg-background p-5 lg:flex">
        {sidebar}
      </aside>
      {mobile && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            aria-label="Close navigation"
            className="absolute inset-0 bg-black/30"
            onClick={() => setMobile(false)}
          />
          <aside className="relative flex h-full w-[280px] max-w-[90vw] flex-col overflow-y-auto bg-background p-5">
            <Button
              size="icon"
              variant="ghost"
              className="absolute right-3 top-3"
              aria-label="Close menu"
              onClick={() => setMobile(false)}
            >
              <X />
            </Button>
            {sidebar}
          </aside>
        </div>
      )}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex min-h-16 items-center justify-between gap-3 border-b border-border bg-background px-4 py-3 sm:px-7">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Open dashboard menu"
              className="lg:hidden"
              onClick={() => setMobile(true)}
            >
              <Menu />
            </Button>
            <p className="hidden text-sm font-semibold text-muted-foreground sm:block">
              {roleTitle(user.role)}
            </p>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
              Sample dashboard data
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Button
              size="icon"
              variant="ghost"
              aria-label="Reset local demo"
              onClick={() => {
                if (window.confirm("Reset all browser-local demo changes?")) {
                  resetDemo();
                  router.push("/login");
                }
              }}
            >
              <RotateCcw className="size-4" />
            </Button>
            <Link href="/dashboard/profile" className="flex items-center gap-2">
              <span className="grid size-10 place-items-center rounded-full bg-primary text-sm font-bold text-white">
                {user.name
                  .split(" ")
                  .slice(0, 2)
                  .map((part) => part[0])
                  .join("")}
              </span>
              <span className="hidden text-sm font-semibold sm:block">
                {user.name}
                <span className="block text-xs font-normal capitalize text-muted-foreground">
                  {user.role}
                </span>
              </span>
            </Link>
          </div>
        </header>
        <main className="mx-auto max-w-[1440px] p-4 sm:p-7 lg:p-9">
          {children}
        </main>
      </div>
    </div>
  );
}

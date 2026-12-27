"use client";

// The shared shell provides dashboard navigation and the signed-out view.
// The signed-in role determines dashboard navigation. Server routes enforce permissions.
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { saveAuthNotice } from "@/components/auth-notice";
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
  Sparkles,
} from "lucide-react";
import { Brand } from "@/components/site-header";
import { ProfileAvatar } from "@/components/profile-avatar";
import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/auth-client";
import { useDemo } from "@/lib/demo-store";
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
  const drawer = useRef<HTMLDialogElement>(null);
  const [logoutError, setLogoutError] = useState(false);
  useEffect(() => {
    if (hydrated && !user) router.replace(`/login?next=${encodeURIComponent(path)}`);
  }, [hydrated, path, router, user]);
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = () => {
      if (desktop.matches) drawer.current?.close();
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);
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
      saveAuthNotice("Signed out.");
      router.replace("/login");
    } catch {
      setLogoutError(true);
      toast.error("Could not log out. Try again.");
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
              onClick={() => drawer.current?.close()}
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
          onClick={() => drawer.current?.close()}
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
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col overflow-y-auto border-r border-border bg-background p-5 lg:flex">
        {sidebar}
      </aside>
      <dialog
        ref={drawer}
        aria-label="Dashboard menu"
        className="dashboard-drawer fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-72 max-w-[calc(100vw-1rem)] overflow-y-auto border-r border-border bg-background text-foreground backdrop:bg-black/40"
        onClick={(event) => { if (event.target === event.currentTarget) drawer.current?.close(); }}
      >
          <div className="relative flex min-h-full flex-col p-4 sm:p-5">
            <Button
              size="icon"
              variant="ghost"
              className="absolute right-3 top-3"
              aria-label="Close menu"
              onClick={() => drawer.current?.close()}
            >
              <X />
            </Button>
            {sidebar}
          </div>
      </dialog>
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex min-h-16 items-center justify-between gap-3 border-b border-border bg-background px-4 py-3 sm:px-7">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Open dashboard menu"
              aria-haspopup="dialog"
              className="lg:hidden"
              onClick={() => drawer.current?.showModal()}
            >
              <Menu />
            </Button>
            <p className="min-w-0 truncate text-sm font-semibold text-muted-foreground">
              {roleTitle(user.role)}
            </p>
          </div>
          <div className="min-w-0 max-w-[45%] shrink-0">
            <Link href="/dashboard/profile" aria-label={`Open profile for ${user.name}`} className="flex min-w-0 items-center gap-2">
              <ProfileAvatar user={user} />
              <span className="hidden min-w-0 text-sm font-semibold sm:block">
                <span className="block truncate">{user.name}</span>
                <span className="block text-xs font-normal capitalize text-muted-foreground">
                  {user.role}
                </span>
              </span>
            </Link>
          </div>
        </header>
        <main className="mx-auto w-full min-w-0 max-w-[1440px] p-3 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}

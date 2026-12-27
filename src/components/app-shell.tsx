"use client";
import { usePathname } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return path.startsWith("/dashboard") ? (
    <>{children}</>
  ) : (
    <>
      <SiteHeader />
      <main className="min-h-[65vh]">{children}</main>
      <SiteFooter />
    </>
  );
}

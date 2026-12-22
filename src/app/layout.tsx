import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "KrishiHaat | From the farm to your home", template: "%s | KrishiHaat" },
  description: "Discover seasonal harvests from Bangladeshi farmer groups and book your share before harvest.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><SiteHeader /><main className="min-h-[65vh]">{children}</main><SiteFooter /></body></html>;
}

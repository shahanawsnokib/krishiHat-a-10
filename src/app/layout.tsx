import type { Metadata } from "next";
import { AppShell } from "@/components/app-shell";
import { Toaster } from "sonner";
import { AuthNotice } from "@/components/auth-notice";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "KrishiHaat | From the farm to your home",
    template: "%s | KrishiHaat",
  },
  description:
    "Discover seasonal harvests from Bangladeshi farmer groups and book your share before harvest.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <AppShell>{children}</AppShell>
        <AuthNotice />
        <Toaster richColors position="bottom-right" />
      </body>
    </html>
  );
}

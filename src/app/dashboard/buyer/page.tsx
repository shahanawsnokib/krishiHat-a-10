"use client";

import { Overview } from "@/components/dashboard/overview";
import { useDemo } from "@/lib/demo-store";

export default function BuyerDashboardPage() {
  const { user } = useDemo();
  if (!user) return null;
  return <Overview user={user} />;
}

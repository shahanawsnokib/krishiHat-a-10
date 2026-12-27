"use client";

import { SandboxOrders } from "@/components/dashboard/sandbox-orders";
import { OrdersView } from "@/components/dashboard/orders";
import { useDemo } from "@/lib/demo-store";

export default function BuyerPaymentsPage() {
  const { user } = useDemo();
  if (!user) return null;
  return <><SandboxOrders /><OrdersView user={user} payments /></>;
}

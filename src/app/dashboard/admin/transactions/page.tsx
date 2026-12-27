"use client";

import { OrdersView } from "@/components/dashboard/orders";
import { useDemo } from "@/lib/demo-store";

export default function AdminTransactionsPage() {
  const { user } = useDemo();
  if (!user) return null;
  return <OrdersView user={user} payments admin />;
}

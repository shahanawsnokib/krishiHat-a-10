"use client";

import Link from "next/link";
import { Package, Truck, Users, Wallet, Sprout } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Bars, Empty, PageHeading, Panel, Stat } from "./dashboard-ui";
import { useDashboardData } from "@/lib/dashboard-api";
import { formatPrice } from "@/lib/utils";
import type { DemoUser } from "@/types/demo";

type Stats = {
  totalOrders: number; activeOrders: number; kgPurchased: number; totalBatches: number; openBatches: number;
  kgSold: number; totalPaisa: number; totalUsers: number; totalOperators: number; pendingOperators: number;
  chart: { label: string; value: number }[];
};

export function Overview({ user }: { user: DemoUser }) {
  const { data, error, loading } = useDashboardData<Stats>("/api/dashboard");
  const buyer = user.role === "buyer";
  const operator = user.role === "operator";
  return <>
    <PageHeading title={buyer ? "Welcome, " + user.name : operator ? "Harvest overview" : "Platform overview"}
      action={buyer ? <Button asChild><Link href="/batches">Browse harvests</Link></Button>
        : operator && user.verified ? <Button asChild><Link href="/dashboard/operator/add-batch">Add batch</Link></Button> : undefined} />
    {operator && !user.verified && <p className="mb-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
      Your account is waiting for admin verification. You can create batches after you are verified.
    </p>}
    {loading && <p role="status">Loading statistics…</p>}
    {error && <p role="alert">{error}</p>}
    {data && <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label={buyer ? "Total orders" : operator ? "Total batches" : "Total users"} value={buyer ? data.totalOrders : operator ? data.totalBatches : data.totalUsers} icon={buyer || operator ? Package : Users} />
        <Stat label={buyer ? "Active orders" : operator ? "Open batches" : "Total operators"} value={buyer ? data.activeOrders : operator ? data.openBatches : data.totalOperators + " (" + data.pendingOperators + " pending)"} icon={buyer ? Truck : Sprout} />
        <Stat label={buyer ? "Kg purchased" : operator ? "Kg sold" : "Total batches"} value={buyer ? data.kgPurchased : operator ? data.kgSold : data.totalBatches} icon={Package} />
        <Stat label={buyer ? "Total spent" : "Valid payment revenue"} value={formatPrice(data.totalPaisa / 100)} icon={Wallet} />
      </div>
      {user.role === "admin" && <Panel className="mt-6" title="Orders by status">
        {data.chart.length ? <Bars values={data.chart} /> : <Empty message="There are no orders to chart yet." />}
      </Panel>}
    </>}
  </>;
}

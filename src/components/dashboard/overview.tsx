"use client";

// Dashboard metrics are calculated from the local sample records. Later, these
// calculations can be replaced with results from the real MongoDB aggregation API.
import Link from "next/link";
import {
  ArrowRight,
  Package,
  CreditCard,
  Truck,
  Sprout,
  Users,
  ShoppingBag,
  CircleDollarSign,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  PageHeading,
  Panel,
  Stat,
  Bars,
  Status,
  Empty,
} from "@/components/dashboard/dashboard-ui";
import { useDemo } from "@/lib/demo-store";
import { batchLabel, orderTotal } from "@/lib/demo-logic";
import { formatPrice } from "@/lib/utils";
import type { DemoUser } from "@/types/demo";

export function Overview({ user }: { user: DemoUser }) {
  const { state } = useDemo();
  const isBuyer = user.role === "buyer";
  const isOperator = user.role === "operator";
  const batches = isOperator
    ? state.batches.filter((item) => item.operatorId === user.id)
    : state.batches;
  const orders = isBuyer
    ? state.orders.filter((item) => item.buyerId === user.id)
    : isOperator
      ? state.orders.filter((item) =>
          batches.some((batch) => batch.id === item.batchId),
        )
      : state.orders;
  const paid = orders.filter((item) => item.paymentStatus === "Demo paid");
  const total = paid.reduce((sum, item) => sum + orderTotal(item), 0);
  const active = orders.filter((item) =>
    ["Confirmed", "Dispatched"].includes(item.status),
  ).length;
  const kg = paid.reduce((sum, item) => sum + item.quantity, 0);
  const open = batches.filter((item) => item.status === "Open").length;
  const byStatus = Object.entries(
    orders.reduce<Record<string, number>>((out, item) => {
      out[item.status] = (out[item.status] ?? 0) + 1;
      return out;
    }, {}),
  ).map(([label, value]) => ({ label, value }));
  const byCrop = Object.entries(
    paid.reduce<Record<string, number>>((out, item) => {
      const category =
        state.batches.find((batch) => batch.id === item.batchId)?.category ??
        "Other";
      out[category] = (out[category] ?? 0) + orderTotal(item);
      return out;
    }, {}),
  ).map(([label, value]) => ({ label, value }));
  return (
    <>
      <PageHeading
        title={
          isBuyer
            ? "Welcome, " + user.name.split(" ")[0]
            : isOperator
              ? "Harvest overview"
              : "Platform overview"
        }
        description={
          isBuyer
            ? "Manage your pre-orders and upcoming deliveries."
            : isOperator
              ? user.group
              : "Activity across the sample KrishiHaat marketplace."
        }
        action={
          <Button asChild>
            <Link
              href={
                isOperator && user.verified
                  ? "/dashboard/operator/batches/new"
                  : isBuyer
                    ? "/batches"
                    : user.role === "admin"
                      ? "/dashboard/admin/users"
                      : "/dashboard/profile"
              }
            >
              {isOperator && user.verified
                ? "Create batch"
                : isBuyer
                  ? "Browse harvests"
                  : user.role === "admin"
                    ? "Manage users"
                    : "View verification"}{" "}
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        }
      />
      {isOperator && !user.verified && (
        <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
          <p className="font-semibold">Verification pending</p>
          <p className="mt-1">
            Your account is waiting for admin verification. You can create batches
            after you are verified.
          </p>
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {isBuyer ? (
          <>
            <Stat
              label="Total orders"
              value={orders.length}
              icon={ShoppingBag}
            />
            <Stat label="Active orders" value={active} icon={Truck} />
            <Stat label="Kg purchased" value={kg + " kg"} icon={Package} />
            <Stat
              label="Demo spending"
              value={formatPrice(total)}
              icon={WalletIcon}
            />
          </>
        ) : isOperator ? (
          <>
            <Stat label="My batches" value={batches.length} icon={Package} />
            <Stat label="Open batches" value={open} icon={Sprout} />
            <Stat
              label="Booked quantity"
              value={
                batches
                  .reduce((sum, item) => sum + item.bookedKg, 0)
                  .toLocaleString() + " kg"
              }
              icon={ShoppingBag}
            />
            <Stat
              label="Demo revenue"
              value={formatPrice(total)}
              icon={CircleDollarSign}
            />
          </>
        ) : (
          <>
            <Stat
              label="Total accounts"
              value={state.users.length}
              icon={Users}
            />
            <Stat
              label="Operators pending"
              value={
                state.users.filter(
                  (item) => item.role === "operator" && !item.verified,
                ).length
              }
              icon={Sprout}
            />
            <Stat label="Open batches" value={open} icon={Package} />
            <Stat
              label="Demo revenue"
              value={formatPrice(total)}
              icon={CircleDollarSign}
            />
          </>
        )}
      </div>
      <div className="mt-6 grid gap-5 xl:grid-cols-2">
        <Panel
          title={
            isBuyer ? "Spending by crop category" : "Revenue by crop category"
          }
          description="Based on locally recorded demo payments."
        >
          <Bars values={byCrop} prefix="৳" />
        </Panel>
        <Panel
          title="Order status"
          description="Current distribution across your visible sample orders."
        >
          <Bars values={byStatus} />
        </Panel>
      </div>
      <Panel
        className="mt-6"
        title={isBuyer ? "Recent pre-orders" : "Recent harvest batches"}
      >
        {isBuyer ? (
          orders.length ? (
            <div className="divide-y divide-border">
              {orders.slice(0, 5).map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-4"
                >
                  <div>
                    <p className="font-semibold">
                      {state.batches.find((batch) => batch.id === item.batchId)
                        ?.title ?? "Harvest"}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {item.quantity} kg · {formatPrice(orderTotal(item))}
                    </p>
                  </div>
                  <Status value={item.status} />
                </div>
              ))}
            </div>
          ) : (
            <Empty message="Place your first demo pre-order to get started." />
          )
        ) : batches.length ? (
          <div className="divide-y divide-border">
            {batches.slice(0, 6).map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 py-4"
              >
                <div>
                  <p className="font-semibold">{item.title}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {item.bookedKg} of {item.totalKg} kg booked
                  </p>
                </div>
                <Status value={batchLabel(item)} />
              </div>
            ))}
          </div>
        ) : (
          <Empty />
        )}
      </Panel>
    </>
  );
}
const WalletIcon = CreditCard;

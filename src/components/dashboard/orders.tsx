"use client";
import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  PageHeading,
  Panel,
  DataTable,
  Status,
  Empty,
  TableCell,
  field,
} from "@/components/dashboard/dashboard-ui";
import { useDemo, updateDemo } from "@/lib/demo-store";
import { orderTotal, simulatePayment } from "@/lib/demo-logic";
import { formatPrice } from "@/lib/utils";
import type { DemoUser } from "@/types/demo";

// One component displays buyer orders, payment history and admin transactions.
// The flags control which columns, filters and actions the view shows.
export function OrdersView({
  user,
  payments = false,
  admin = false,
}: {
  user: DemoUser;
  payments?: boolean;
  admin?: boolean;
}) {
  const { state } = useDemo();
  const [filter, setFilter] = useState("");
  const [message, setMessage] = useState("");
  // In the browser demo, buyers see their own records while admins see all records.
  // This filter must never be relied on as real data security.
  const visible = state.orders.filter(
    (order) => admin || order.buyerId === user.id,
  );
  const orders = visible.filter(
    (order) =>
      !filter ||
      (payments || admin ? order.paymentStatus : order.status) === filter,
  );
  const options = Array.from(
    new Set(
      visible.map((order) =>
        payments || admin ? order.paymentStatus : order.status,
      ),
    ),
  );
  function pay(id: string) {
    // The shared simulation checks ownership, stock, price and payment status.
    // It does not contact SSLCommerz or process any real money.
    try {
      updateDemo((current) => simulatePayment(current, id, user.id));
      setMessage("Demo payment recorded. No real money was collected.");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to update demo payment.",
      );
    }
  }
  function refund(id: string) {
    // Only pending demo refunds are changed. This is a status update, not a transfer.
    if (
      !window.confirm(
        "Mark this simulated transaction as refunded? No money will be transferred.",
      )
    )
      return;
    updateDemo((current) => ({
      ...current,
      orders: current.orders.map((order) =>
        order.id === id && order.paymentStatus === "Refund pending"
          ? { ...order, paymentStatus: "Demo refunded" }
          : order,
      ),
    }));
    setMessage("Demo refund status updated. No real refund was issued.");
  }
  return (
    <>
      <PageHeading
        title={
          admin
            ? "Transactions"
            : payments
              ? "Payment history"
              : "My pre-orders"
        }
        description={
          admin
            ? "Monitor simulated payment records and refund states."
            : payments
              ? "View your browser-local payment history."
              : "Follow your harvest from reservation to delivery."
        }
        action={
          !admin && (
            <Button asChild>
              <Link href="/batches">Browse harvests</Link>
            </Button>
          )
        }
      />
      <Panel>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            {orders.length} {payments || admin ? "payment records" : "orders"}
          </p>
          <label className="flex items-center gap-2 text-sm">
            Status{" "}
            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              className={field + " max-w-48"}
            >
              <option value="">All statuses</option>
              {options.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
        </div>
        {message && (
          <p role="status" className="mb-4 rounded-xl bg-muted p-3 text-sm">
            {message}
          </p>
        )}
        {orders.length ? (
          <DataTable
            headings={[
              "Order",
              ...(admin ? ["Buyer"] : []),
              "Harvest",
              "Quantity",
              "Total",
              "Status",
              "Payment",
              "Action",
            ]}
          >
            {orders.map((order) => {
              const batch = state.batches.find(
                (item) => item.id === order.batchId,
              );
              return (
                <tr role="row" key={order.id}>
                  <TableCell label="Order">
                    <p className="font-semibold">{order.id}</p>
                    <p className="text-xs text-muted-foreground">
                      {order.createdAt}
                    </p>
                  </TableCell>
                  {admin && (
                    <TableCell label="Buyer">
                      {state.users.find((item) => item.id === order.buyerId)
                        ?.name ?? "Buyer"}
                    </TableCell>
                  )}
                  <TableCell label="Harvest">
                    {batch ? (
                      <Link
                        className="font-medium text-primary hover:underline"
                        href={"/batches/" + batch.id}
                      >
                        {batch.title}
                      </Link>
                    ) : (
                      "Harvest"
                    )}
                  </TableCell>
                  <TableCell label="Quantity">{order.quantity} kg</TableCell>
                  <TableCell label="Total">{formatPrice(orderTotal(order))}</TableCell>
                  <TableCell label="Status">
                    <Status value={order.status} />
                  </TableCell>
                  <TableCell label="Payment">
                    <Status value={order.paymentStatus} />
                  </TableCell>
                  <TableCell label="Action">
                    {!admin &&
                    order.status === "Awaiting payment" &&
                    order.paymentStatus === "Not paid" ? (
                      <div className="flex flex-col gap-1">
                        <Button size="sm" onClick={() => pay(order.id)}>
                          Simulate payment
                        </Button>
                        <span className="text-xs text-muted-foreground">
                          No charge
                        </span>
                      </div>
                    ) : admin && order.paymentStatus === "Refund pending" ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => refund(order.id)}
                      >
                        Demo refund
                      </Button>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </TableCell>
                </tr>
              );
            })}
          </DataTable>
        ) : (
          <Empty message="No matching records." />
        )}
        <p className="mt-4 text-xs text-muted-foreground">
          Demo only: SSLCommerz is not connected, and no real payment or refund
          is processed.
        </p>
      </Panel>
    </>
  );
}

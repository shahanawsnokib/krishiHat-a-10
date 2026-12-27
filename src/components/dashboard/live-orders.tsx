"use client";

import Link from "next/link";
import { useState } from "react";
import { useDashboardData } from "@/lib/dashboard-api";
import { formatPrice } from "@/lib/utils";
import { DataTable, Empty, PageHeading, Panel, Status, cell, field } from "./dashboard-ui";
import { TableThumbnail } from "./table-thumbnail";

type Order = {
  id: string; harvestTitle: string; farmName?: string; quantity: number; totalPaisa: number;
  image?: string; harvestDate?: string; status: string; paymentStatus: string;
};
type Payment = {
  id: string; cropName: string; buyerEmail: string; operatorEmail?: string; tranId: string; amount: number;
  cardType: string; status: "VALID" | "FAILED" | "CANCELLED"; createdAt: string;
};

export function BuyerOrders() {
  const { data, loading, error } = useDashboardData<Order[]>("/api/orders/mine");
  const [status, setStatus] = useState("");
  const orders = data?.filter(order => !status || order.status === status);
  return <>
    <PageHeading title="My pre-orders" />
    <Panel><label className="mb-4 block">Order status <select className={field} value={status} onChange={e => setStatus(e.target.value)}>
      <option value="">All</option>{["Awaiting payment", "Confirmed", "Dispatched", "Delivered", "Cancelled", "Failed"].map(value => <option key={value}>{value}</option>)}
    </select></label>
    {loading ? <p role="status">Loading orders…</p> : error ? <p role="alert">{error}</p> : orders?.length
      ? <DataTable headings={["Harvest", "Farm", "Quantity", "Total", "Harvest date", "Order", "Payment"]}>
        {orders.map(order => <tr key={order.id}>
          <td className={cell}><div className="flex items-center gap-3"><TableThumbnail image={order.image} /><Link className="text-primary underline" href={`/payment/success?order=${order.id}`}>{order.harvestTitle}</Link></div></td>
          <td className={cell}>{order.farmName || "—"}</td><td className={cell}>{order.quantity} kg</td>
          <td className={cell}>{formatPrice(order.totalPaisa / 100)}</td><td className={cell}>{order.harvestDate || "—"}</td>
          <td className={cell}><Status value={order.status} /></td><td className={cell}><Status value={order.paymentStatus} /></td>
        </tr>)}
      </DataTable> : <Empty message="You have no orders with this status." />}
    </Panel>
  </>;
}

export function PaymentHistory({ admin = false }: { admin?: boolean }) {
  const { data, loading, error } = useDashboardData<Payment[]>(admin ? "/api/payments/all" : "/api/payments/mine");
  const [status, setStatus] = useState("");
  const payments = data?.filter(payment => !status || payment.status === status);
  const total = data?.filter(payment => payment.status === "VALID").reduce((sum, payment) => sum + payment.amount, 0);
  return <>
    <PageHeading title={admin ? "Transactions" : "Payment history"} description={admin && total !== undefined ? "Valid revenue " + formatPrice(total) : undefined} />
    <Panel><label className="mb-4 block">Payment status <select className={field} value={status} onChange={e => setStatus(e.target.value)}>
      <option value="">All</option>{["VALID", "FAILED", "CANCELLED"].map(value => <option key={value}>{value}</option>)}
    </select></label>
    {loading ? <p role="status">Loading payments…</p> : error ? <p role="alert">{error}</p> : payments?.length
      ? <DataTable headings={["Transaction", ...(admin ? ["Buyer", "Operator"] : []), "Crop", "Amount", "Method", "Status", "Date"]}>
        {payments.map(payment => <tr key={payment.id}><td className={cell}>{payment.tranId}</td>{admin && <><td className={cell}>{payment.buyerEmail}</td><td className={cell}>{payment.operatorEmail || "—"}</td></>}
          <td className={cell}>{payment.cropName}</td><td className={cell}>{formatPrice(payment.amount)}</td><td className={cell}>{payment.cardType || "—"}</td>
          <td className={cell}><Status value={payment.status} /></td><td className={cell}>{new Date(payment.createdAt).toLocaleDateString("en-BD")}</td>
        </tr>)}
      </DataTable> : <Empty message="No payment records match this status." />}
    </Panel>
  </>;
}

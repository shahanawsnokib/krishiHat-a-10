"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { dashboardRequest, useDashboardData } from "@/lib/dashboard-api";
import { districts } from "@/lib/demo-data";
import type { Crop, DemoBatch, DemoUser } from "@/types/demo";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DataTable, Empty, PageHeading, Panel, Status, TableCell, field } from "./dashboard-ui";
import { ConfirmAction } from "./confirm-action";
import { TableThumbnail } from "./table-thumbnail";

function isVerifiedOperator(user: DemoUser) {
  return user.role === "operator" && user.verified;
}

export function BatchesView({ user, admin = false }: { user: DemoUser; admin?: boolean }) {
  const { data, loading, error, reload } = useDashboardData<DemoBatch[]>(admin ? "/api/batches/all" : "/api/batches/mine");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const batches = data?.filter(batch => !status || batch.status === status);

  async function remove(id: string) {
    setBusy(true);
    try {
      await dashboardRequest("/api/batches/" + id, "DELETE");
      toast.success("Batch deleted.");
      reload();
    } catch (issue) { toast.error(issue instanceof Error ? issue.message : "Could not delete batch."); }
    finally { setBusy(false); }
  }

  return <>
    <PageHeading title={admin ? "All batches" : "My harvest batches"} action={!admin && isVerifiedOperator(user)
      ? <Button asChild><Link href="/dashboard/operator/add-batch">Add batch</Link></Button> : undefined} />
    {!admin && !user.verified && <p className="mb-4 rounded-xl bg-amber-50 p-3 text-amber-900">Your account is waiting for admin verification.</p>}
    <Panel>
      <label className="mb-4 block">Status <select className={field} value={status} onChange={e => setStatus(e.target.value)}>
        <option value="">All</option>{["Open", "Dispatched", "Delivered", "Cancelled"].map(value => <option key={value}>{value}</option>)}
      </select></label>
      {loading ? <p role="status">Loading harvests…</p> : error ? <p role="alert">{error}</p> : batches?.length
        ? <DataTable headings={["Harvest", "Crop and farm", "Harvest date", "Sold / total kg", "Price/kg", "Status", ...(admin ? [] : ["Actions"])]}>
          {batches.map(batch => <tr role="row" key={batch.id}>
            <TableCell label="Harvest"><div className="flex items-center gap-3"><TableThumbnail image={batch.image} /><Link className="text-primary underline" href={"/batches/" + batch.id}>{batch.title}</Link></div></TableCell>
            <TableCell label="Crop and farm">{batch.crop} · {batch.operator}</TableCell><TableCell label="Harvest date">{batch.harvestDate}</TableCell>
            <TableCell label="Sold / total kg">{batch.bookedKg} / {batch.totalKg}</TableCell><TableCell label="Price/kg">{formatPrice(batch.pricePerKg)}</TableCell>
            <TableCell label="Status"><Status value={batch.status} /></TableCell>
            {!admin && <TableCell label="Actions"><div className="flex flex-wrap gap-2">
              <Button asChild variant="outline"><Link href={`/dashboard/operator/batches/${batch.id}`}>View orders</Link></Button>
              {isVerifiedOperator(user) && batch.status === "Open" && <>
                <Button asChild variant="outline"><Link href={`/dashboard/operator/batches/${batch.id}/edit`}>Edit</Link></Button>
                <ConfirmAction label="Delete" message={`Delete ${batch.title}? Batches with order history cannot be deleted.`} onConfirm={() => void remove(batch.id)} disabled={busy} />
              </>}
            </div></TableCell>}
          </tr>)}
        </DataTable> : <Empty message="No harvest batches match this status." />}
    </Panel>
  </>;
}

export function BatchEditor({ user, batch }: { user: DemoUser; batch?: DemoBatch }) {
  const router = useRouter();
  const { data: crops, loading, error } = useDashboardData<Crop[]>(isVerifiedOperator(user) ? "/api/crops" : "");
  const [busy, setBusy] = useState(false);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    try {
      await dashboardRequest(batch ? "/api/batches/" + batch.id : "/api/batches", batch ? "PATCH" : "POST", {
        ...values, totalKg: Number(values.totalKg), pricePerKg: Number(values.pricePerKg),
        minimumOrderKg: Number(values.minimumOrderKg), deliveryCharge: Number(values.deliveryCharge),
      });
      toast.success(batch ? "Batch updated." : "Harvest published.");
      router.push("/dashboard/operator/batches");
    } catch (issue) { toast.error(issue instanceof Error ? issue.message : "Could not save batch."); }
    finally { setBusy(false); }
  }

  if (!isVerifiedOperator(user)) return <Panel title="Awaiting admin verification">Only verified operators can create or edit batches.</Panel>;
  if (batch && batch.status !== "Open") return <Panel title="This batch is closed">Only open batches can be edited.</Panel>;
  return <>
    <PageHeading title={batch ? "Edit harvest batch" : "Add harvest batch"} />
    <Panel title={user.group || user.name}>
      {loading ? <p role="status">Loading active crops…</p> : error ? <p role="alert">{error}</p> : !crops?.length
        ? <Empty message="An admin must activate a crop before you can create a batch." />
        : <form className="grid gap-4 sm:grid-cols-2" onSubmit={save}>
          <label>Crop<select className={field} name="cropId" required defaultValue={batch?.cropId || ""}>
            <option value="" disabled>Choose crop</option>{crops.map(crop => <option key={crop.id} value={crop.id}>{crop.name}</option>)}
          </select></label>
          <label>Title<Input name="title" required defaultValue={batch?.title} /></label>
          <label className="sm:col-span-2">Description<textarea className={field} name="description" required defaultValue={batch?.description} /></label>
          <label>Image URL<Input name="image" defaultValue={batch?.image} /></label>
          <label>District<select className={field} name="district" defaultValue={batch?.district || user.district}>{districts.map(district => <option key={district}>{district}</option>)}</select></label>
          <label>Harvest date<Input type="date" name="harvestDate" required defaultValue={batch?.harvestDate} /></label>
          <label>Total kg<Input type="number" name="totalKg" min={Math.max(1, batch?.bookedKg || 0)} required defaultValue={batch?.totalKg} /></label>
          <label>BDT per kg<Input type="number" name="pricePerKg" min="0.01" step="0.01" required defaultValue={batch?.pricePerKg} /></label>
          <label>Minimum order kg<Input type="number" name="minimumOrderKg" min="1" required defaultValue={batch?.minimumOrderKg || 1} /></label>
          <label>Delivery charge BDT<Input type="number" name="deliveryCharge" min="0" step="0.01" required defaultValue={batch?.deliveryCharge || 0} /></label>
          <div className="sm:col-span-2"><Button disabled={busy} type="submit">{busy ? "Saving…" : "Save batch"}</Button></div>
        </form>}
    </Panel>
  </>;
}

type BatchOrder = { id: string; buyerName: string; phone: string; district: string; address: string; quantity: number; totalPaisa: number; status: string; paymentStatus: string };

export function OperatorBatchDetail({ id, batch, user }: { id: string; batch: DemoBatch; user: DemoUser }) {
  const { data, loading, error, reload } = useDashboardData<BatchOrder[]>(`/api/batches/${id}/orders`);
  const [status, setStatus] = useState(batch.status);
  const [busy, setBusy] = useState(false);
  async function change(next: DemoBatch["status"]) {
    setBusy(true);
    try {
      const updated = await dashboardRequest<DemoBatch>(`/api/batches/${id}/status`, "PATCH", { status: next });
      setStatus(updated.status);
      toast.success("Batch status updated.");
      reload();
    } catch (issue) { toast.error(issue instanceof Error ? issue.message : "Could not update batch."); }
    finally { setBusy(false); }
  }
  return <>
    <PageHeading title={batch.title} description={`${status} · ${batch.bookedKg} kg sold · ${batch.totalKg - batch.bookedKg} kg left`} />
    <Panel title="Batch orders">
      {isVerifiedOperator(user) && <div className="mb-4 flex flex-wrap gap-2">
        {status === "Open" && <>
          <ConfirmAction label="Mark dispatched" message="Dispatch this batch and its paid orders?" onConfirm={() => void change("Dispatched")} disabled={busy} />
          <ConfirmAction label="Cancel batch" message="Cancel this harvest? Paid orders will become refund pending." onConfirm={() => void change("Cancelled")} disabled={busy} />
        </>}
        {status === "Dispatched" && <ConfirmAction label="Mark delivered" message="Mark this batch and its dispatched orders delivered?" onConfirm={() => void change("Delivered")} disabled={busy} />}
      </div>}
      {loading ? <p role="status">Loading orders…</p> : error ? <p role="alert">{error}</p> : data?.length
        ? <><p className="mb-3">{data.length} orders · {formatPrice(data.filter(order => order.paymentStatus === "Paid").reduce((sum, order) => sum + order.totalPaisa, 0) / 100)} paid</p>
          <DataTable headings={["Buyer", "Phone", "Delivery address", "Quantity", "Total", "Order", "Payment"]}>
          {data.map(order => <tr role="row" key={order.id}><TableCell label="Buyer">{order.buyerName}</TableCell><TableCell label="Phone">{order.phone}</TableCell>
            <TableCell label="Delivery address">{order.district}, {order.address}</TableCell><TableCell label="Quantity">{order.quantity} kg</TableCell><TableCell label="Total">{formatPrice(order.totalPaisa / 100)}</TableCell>
            <TableCell label="Order"><Status value={order.status} /></TableCell><TableCell label="Payment"><Status value={order.paymentStatus} /></TableCell></tr>)}
        </DataTable></> : <Empty message="This batch has no orders." />}
    </Panel>
  </>;
}

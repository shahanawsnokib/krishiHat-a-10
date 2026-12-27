"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  PageHeading,
  Panel,
  DataTable,
  Status,
  Empty,
  cell,
  field,
} from "@/components/dashboard/dashboard-ui";
import { useDemo, updateDemo, demoId } from "@/lib/demo-store";
import {
  availableKg,
  batchLabel,
  changeBatchStatus,
  orderTotal,
} from "@/lib/demo-logic";
import { districts } from "@/lib/demo-data";
import { formatHarvestDate } from "@/lib/harvest-data";
import { formatPrice } from "@/lib/utils";
import type { BatchStatus, DemoBatch, DemoUser } from "@/types/demo";

// Reuse the same batch table for admins and operators. Admins see all batches;
// operators see only the batches linked to their own sample account.
export function BatchesView({
  user,
  admin = false,
}: {
  user: DemoUser;
  admin?: boolean;
}) {
  const { state } = useDemo();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  const batches = state.batches.filter(
    (item) =>
      (admin || item.operatorId === user.id) &&
      (!filter || batchLabel(item) === filter) &&
      item.title.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <>
      <PageHeading
        title={admin ? "All harvest batches" : "My harvest batches"}
        description={
          admin
            ? "Monitor every farmer group's harvest status."
            : "Manage upcoming harvests and view their buyer lists."
        }
        action={
          !admin &&
          user.verified && (
            <Button asChild>
              <Link href="/dashboard/operator/batches/new">
                <Plus className="size-4" /> Create batch
              </Link>
            </Button>
          )
        }
      />
      {!admin && !user.verified && (
        <p className="mb-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
          Your demo operator account is awaiting verification.
        </p>
      )}
      <Panel>
        <div className="mb-5 flex flex-wrap gap-3">
          <Input
            className="max-w-xs"
            aria-label="Search batches"
            placeholder="Search harvests"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <select
            aria-label="Filter status"
            className={field + " max-w-48"}
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="">All statuses</option>
            {["Open", "Sold out", "Dispatched", "Delivered", "Cancelled"].map(
              (item) => (
                <option key={item}>{item}</option>
              ),
            )}
          </select>
        </div>
        {batches.length ? (
          <DataTable
            headings={[
              "Harvest",
              "District",
              "Date",
              "Available",
              "Price/kg",
              "Status",
              "Action",
            ]}
          >
            {batches.map((batch) => (
              <tr key={batch.id}>
                <td className={cell}>
                  <p className="font-semibold">{batch.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {batch.operator}
                  </p>
                </td>
                <td className={cell}>{batch.district}</td>
                <td className={cell}>{formatHarvestDate(batch.harvestDate)}</td>
                <td className={cell}>
                  {availableKg(batch)} / {batch.totalKg} kg
                </td>
                <td className={cell}>{formatPrice(batch.pricePerKg)}</td>
                <td className={cell}>
                  <Status value={batchLabel(batch)} />
                </td>
                <td className={cell}>
                  <Button asChild size="sm" variant="outline">
                    <Link
                      href={
                        admin
                          ? "/batches/" + batch.id
                          : "/dashboard/operator/batches/" + batch.id
                      }
                    >
                      View
                    </Link>
                  </Button>
                </td>
              </tr>
            ))}
          </DataTable>
        ) : (
          <Empty message="No matching harvest batches." />
        )}
      </Panel>
    </>
  );
}

// The optional batch prop makes this form work for both creating and editing.
// Existing values become the initial form state when an operator edits a batch.
export function BatchEditor({
  user,
  batch,
}: {
  user: DemoUser;
  batch?: DemoBatch;
}) {
  const { state } = useDemo();
  const router = useRouter();
  const [cropId, setCropId] = useState(batch?.cropId ?? "");
  const [district, setDistrict] = useState(batch?.district ?? user.district);
  const [title, setTitle] = useState(batch?.title ?? "");
  const [description, setDescription] = useState(batch?.description ?? "");
  const [date, setDate] = useState(batch?.harvestDate ?? "");
  const [total, setTotal] = useState(String(batch?.totalKg ?? ""));
  const [price, setPrice] = useState(String(batch?.pricePerKg ?? ""));
  const [minimum, setMinimum] = useState(String(batch?.minimumOrderKg ?? "1"));
  const [delivery, setDelivery] = useState(
    String(batch?.deliveryCharge ?? "100"),
  );
  const [image, setImage] = useState(batch?.image ?? "");
  const [message, setMessage] = useState("");
  if (
    !user.verified ||
    (batch && (batch.operatorId !== user.id || batch.status !== "Open"))
  )
    return (
      <Panel title="Batch editing unavailable">
        <p className="text-sm text-muted-foreground">
          Only verified operators can edit their own open harvest batches.
        </p>
      </Panel>
    );
  function draftDescription() {
    const crop = state.crops.find((item) => item.id === cropId);
    if (!crop || !title.trim()) {
      setMessage("Choose a crop and add a title first.");
      return;
    }
    setDescription(
      title.trim() +
        " is an upcoming " +
        crop.name.toLowerCase() +
        " harvest from " +
        district +
        ". Reserve your share in advance and receive produce after the scheduled harvest.",
    );
    setMessage(
      "Local template added. Review the description before publishing.",
    );
  }
  function save(event: FormEvent<HTMLFormElement>) {
    // Prevent a full page reload, convert input strings into numbers and
    // validate the required fields before saving any draft data locally.
    event.preventDefault();
    const crop = state.crops.find((item) => item.id === cropId && item.active);
    const totalKg = Number(total),
      pricePerKg = Number(price),
      minimumOrderKg = Number(minimum),
      deliveryCharge = Number(delivery);
    if (
      !crop ||
      !title.trim() ||
      !description.trim() ||
      !date ||
      ![totalKg, pricePerKg, minimumOrderKg, deliveryCharge].every(
        Number.isFinite,
      ) ||
      !Number.isInteger(totalKg) ||
      !Number.isInteger(minimumOrderKg) ||
      totalKg <= 0 ||
      pricePerKg <= 0 ||
      minimumOrderKg <= 0 ||
      minimumOrderKg > totalKg ||
      totalKg < (batch?.bookedKg ?? 0) ||
      deliveryCharge < 0
    ) {
      setMessage(
        "Check the crop, required fields, quantities and price. Total kg cannot be below booked kg.",
      );
      return;
    }
    if (!batch && date < new Date().toISOString().slice(0, 10)) {
      setMessage("Choose an upcoming harvest date.");
      return;
    }
    // Keep an edited batch's original ID and booked quantity so existing orders remain linked.
    const newBatch: DemoBatch = {
      id: batch?.id ?? demoId("batch"),
      cropId,
      crop: crop.name,
      category: crop.category,
      operatorId: user.id,
      operator: user.group ?? user.name,
      status: "Open",
      district,
      title: title.trim(),
      description: description.trim(),
      harvestDate: date,
      totalKg,
      bookedKg: batch?.bookedKg ?? 0,
      pricePerKg,
      minimumOrderKg,
      deliveryCharge,
      image: image || crop.image,
    };
    updateDemo((current) => ({
      ...current,
      batches: batch
        ? current.batches.map((item) =>
            item.id === batch.id ? newBatch : item,
          )
        : [newBatch, ...current.batches],
    }));
    router.push("/dashboard/operator/batches");
  }
  return (
    <>
      <PageHeading
        title={batch ? "Edit harvest batch" : "Create harvest batch"}
        description="Enter harvest details, quantity and pricing. Changes stay in this demo browser."
      />
      <Panel className="max-w-3xl">
        <form className="grid gap-5 sm:grid-cols-2" onSubmit={save}>
          <label className="space-y-2 text-sm font-medium">
            Crop
            <select
              required
              className={field}
              value={cropId}
              onChange={(event) => setCropId(event.target.value)}
            >
              <option value="">Choose crop</option>
              {state.crops
                .filter((item) => item.active)
                .map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
            </select>
          </label>
          <label className="space-y-2 text-sm font-medium">
            District
            <select
              className={field}
              value={district}
              onChange={(event) => setDistrict(event.target.value)}
            >
              {districts.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label className="space-y-2 text-sm font-medium sm:col-span-2">
            Batch title
            <Input
              required
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. Rajshahi Himsagar Mango"
            />
          </label>
          <div className="sm:col-span-2">
            <div className="mb-2 flex justify-between gap-3">
              <label htmlFor="description" className="text-sm font-medium">
                Description
              </label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={draftDescription}
              >
                <Sparkles className="size-4" /> Draft description
              </Button>
            </div>
            <textarea
              id="description"
              required
              className="min-h-28 w-full rounded-xl border border-border bg-background p-3 text-sm"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Local template preview; Gemini is not connected.
            </p>
          </div>
          <label className="space-y-2 text-sm font-medium">
            Harvest date
            <Input
              type="date"
              required
              value={date}
              onChange={(event) => setDate(event.target.value)}
            />
          </label>
          <label className="space-y-2 text-sm font-medium">
            Total quantity (kg)
            <Input
              required
              type="number"
              min={Math.max(1, batch?.bookedKg ?? 0)}
              step="1"
              value={total}
              onChange={(event) => setTotal(event.target.value)}
            />
          </label>
          <label className="space-y-2 text-sm font-medium">
            Price per kg (BDT)
            <Input
              required
              type="number"
              min="1"
              step="any"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
            />
          </label>
          <label className="space-y-2 text-sm font-medium">
            Minimum order (kg)
            <Input
              required
              type="number"
              min="1"
              step="1"
              value={minimum}
              onChange={(event) => setMinimum(event.target.value)}
            />
          </label>
          <label className="space-y-2 text-sm font-medium">
            Delivery charge (BDT)
            <Input
              required
              type="number"
              min="0"
              step="any"
              value={delivery}
              onChange={(event) => setDelivery(event.target.value)}
            />
          </label>
          <label className="space-y-2 text-sm font-medium">
            Optional image URL
            <Input
              type="url"
              value={image}
              onChange={(event) => setImage(event.target.value)}
              placeholder="https://..."
            />
          </label>
          {message && (
            <p
              role="status"
              className="rounded-xl bg-muted p-3 text-sm sm:col-span-2"
            >
              {message}
            </p>
          )}
          <div className="flex flex-wrap gap-3 sm:col-span-2">
            <Button type="submit">
              {batch ? "Save changes" : "Publish demo batch"}
            </Button>
            <Button asChild variant="outline">
              <Link href="/dashboard/operator/batches">Cancel</Link>
            </Button>
          </div>
        </form>
      </Panel>
    </>
  );
}

// The route supplies a batch ID. Find that batch only if the current operator owns it.
export function OperatorBatchDetail({
  id,
  user,
}: {
  id: string;
  user: DemoUser;
}) {
  const { state } = useDemo();
  const [message, setMessage] = useState("");
  const batch = state.batches.find(
    (item) => item.id === id && item.operatorId === user.id,
  );
  if (!batch)
    return (
      <Panel title="Batch not found">
        <Button asChild variant="outline">
          <Link href="/dashboard/operator/batches">Back to batches</Link>
        </Button>
      </Panel>
    );
  const orders = state.orders.filter((item) => item.batchId === id);
  function change(status: BatchStatus) {
    // Confirm status changes before calling the shared business rules. Those rules
    // update the batch and all of its related demo orders together.
    if (
      !window.confirm(
        status === "Cancelled"
          ? "Cancel this demo harvest? Its paid orders will become refund pending."
          : "Update the demo batch to " + status + "?",
      )
    )
      return;
    try {
      updateDemo((current) => changeBatchStatus(current, id, status, user));
      setMessage("Demo batch and order statuses updated.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not update.");
    }
  }
  return (
    <>
      <Link
        className="mb-4 inline-flex items-center gap-2 text-sm text-primary"
        href="/dashboard/operator/batches"
      >
        <ArrowLeft className="size-4" /> My batches
      </Link>
      <PageHeading
        title={batch.title}
        description={
          batch.district + " · " + formatHarvestDate(batch.harvestDate)
        }
        action={<Status value={batchLabel(batch)} />}
      />
      <Panel title="Harvest management">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <p className="text-xs text-muted-foreground">Booked</p>
            <p className="text-xl font-bold">{batch.bookedKg} kg</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Remaining</p>
            <p className="text-xl font-bold">{availableKg(batch)} kg</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Price/kg</p>
            <p className="text-xl font-bold">{formatPrice(batch.pricePerKg)}</p>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          {user.verified && batch.status === "Open" && (
            <>
              <Button asChild variant="outline">
                <Link
                  href={"/dashboard/operator/batches/" + batch.id + "/edit"}
                >
                  Edit batch
                </Link>
              </Button>
              <Button onClick={() => change("Dispatched")}>
                Mark dispatched
              </Button>
              <Button variant="outline" onClick={() => change("Cancelled")}>
                Cancel harvest
              </Button>
            </>
          )}
          {user.verified && batch.status === "Dispatched" && (
            <Button onClick={() => change("Delivered")}>Mark delivered</Button>
          )}
          <Button asChild variant="ghost">
            <Link href={"/batches/" + batch.id}>View public page</Link>
          </Button>
        </div>
        {message && (
          <p role="status" className="mt-4 rounded-lg bg-muted p-3 text-sm">
            {message}
          </p>
        )}
      </Panel>
      <Panel
        title="Buyer list"
        description="Sample orders linked to this batch."
        className="mt-6"
      >
        {orders.length ? (
          <DataTable
            headings={[
              "Buyer",
              "Order",
              "Quantity",
              "Total",
              "Status",
              "Payment",
            ]}
          >
            {orders.map((order) => (
              <tr key={order.id}>
                <td className={cell}>
                  {state.users.find((item) => item.id === order.buyerId)
                    ?.name ?? "Buyer"}
                </td>
                <td className={cell}>{order.id}</td>
                <td className={cell}>{order.quantity} kg</td>
                <td className={cell}>{formatPrice(orderTotal(order))}</td>
                <td className={cell}>
                  <Status value={order.status} />
                </td>
                <td className={cell}>
                  <Status value={order.paymentStatus} />
                </td>
              </tr>
            ))}
          </DataTable>
        ) : (
          <Empty message="No demo orders for this harvest yet." />
        )}
      </Panel>
    </>
  );
}

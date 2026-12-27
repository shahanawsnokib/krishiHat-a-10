import type {
  BatchStatus,
  DemoBatch,
  DemoOrder,
  DemoState,
  DemoUser,
  Role,
} from "@/types/demo";

// Available stock is the harvest's total weight minus its already booked weight.
// Math.max prevents a negative number from being displayed in the UI.
export function availableKg(batch: DemoBatch) {
  return Math.max(0, batch.totalKg - batch.bookedKg);
}

// Sold out is a display label. The batch still has its Open lifecycle status.
export function batchLabel(batch: DemoBatch) {
  return batch.status === "Open" && availableKg(batch) === 0
    ? "Sold out"
    : batch.status;
}

// The delivery charge is a flat fee for this order, not a fee per kilogram.
export function orderTotal(order: DemoOrder) {
  return order.quantity * order.pricePerKg + order.deliveryCharge;
}

// Every role has its own dashboard route (buyer, operator or admin).
export function dashboardPath(role: Role) {
  return "/dashboard/" + role;
}

// Reject closed batches, fractional quantities and orders outside the allowed range.
export function validateQuantity(batch: DemoBatch, quantity: number) {
  return (
    batch.status === "Open" &&
    Number.isInteger(quantity) &&
    quantity >= batch.minimumOrderKg &&
    quantity <= availableKg(batch)
  );
}

export function simulatePayment(state: DemoState, id: string, buyerId = state.sessionId): DemoState {
  // This is a local simulation, not an SSLCommerz transaction.
  // Check the order and stock before changing either record.
  // An already paid order must not be paid twice or reduce the stock twice.
  const order = state.orders.find((item) => item.id === id);
  if (
    !order ||
    buyerId !== order.buyerId ||
    order.paymentStatus !== "Not paid" ||
    order.status !== "Awaiting payment"
  )
    throw new Error("This demo order cannot be paid.");
  const batch = state.batches.find((item) => item.id === order.batchId);
  if (!batch || !validateQuantity(batch, order.quantity))
    throw new Error(
      "The batch is no longer available in the requested quantity.",
    );
  if (
    batch.pricePerKg !== order.pricePerKg ||
    batch.deliveryCharge !== order.deliveryCharge
  )
    throw new Error(
      "The price has changed. Create a new demo pre-order for the current price.",
    );
  // Create new arrays instead of directly mutating the old state. Only the
  // matching batch and order are changed; all other records stay as they are.
  // In production these updates must happen safely together on the backend.
  return {
    ...state,
    batches: state.batches.map((item) =>
      item.id === batch.id
        ? { ...item, bookedKg: item.bookedKg + order.quantity }
        : item,
    ),
    orders: state.orders.map((item) =>
      item.id === id
        ? { ...item, status: "Confirmed", paymentStatus: "Demo paid" }
        : item,
    ),
  };
}

export function changeBatchStatus(
  state: DemoState,
  id: string,
  status: BatchStatus,
  user: DemoUser | undefined = state.users.find((item) => item.id === state.sessionId),
): DemoState {
  // Only a verified sample operator who owns this batch can change it.
  const batch = state.batches.find((item) => item.id === id);
  if (
    !batch ||
    !user?.verified ||
    user.role !== "operator" ||
    batch.operatorId !== user.id
  )
    throw new Error("Only the verified owner can update a batch.");
  // Enforce the lifecycle: Open -> Dispatched -> Delivered, or Open -> Cancelled.
  // Delivered and cancelled batches cannot move to another status in this demo.
  const valid =
    batch.status === "Open"
      ? ["Dispatched", "Cancelled"]
      : batch.status === "Dispatched"
        ? ["Delivered"]
        : [];
  if (!valid.includes(status))
    throw new Error("This status transition is not allowed.");
  return {
    ...state,
    batches: state.batches.map((item) =>
      item.id === id ? { ...item, status } : item,
    ),
    orders: state.orders.map((order) => {
      // Synchronize only orders belonging to this batch. Unpaid orders are cancelled;
      // paid orders follow the shipping status or become refund pending on cancellation.
      // Marking a refund as pending does not actually send money back to a buyer.
      if (order.batchId !== id) return order;
      if (order.status === "Awaiting payment")
        return { ...order, status: "Cancelled" };
      if (order.paymentStatus !== "Demo paid") return order;
      if (status === "Cancelled")
        return {
          ...order,
          status: "Cancelled",
          paymentStatus: "Refund pending",
        };
      if (status === "Dispatched" || status === "Delivered")
        return { ...order, status };
      return order;
    }),
  };
}

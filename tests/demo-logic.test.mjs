import assert from "node:assert/strict";
import test from "node:test";
import {
  availableKg,
  batchLabel,
  validateQuantity,
  simulatePayment,
  changeBatchStatus,
  orderTotal,
} from "../src/lib/demo-logic.ts";

const batch = {
  id: "batch",
  operatorId: "operator",
  status: "Open",
  totalKg: 10,
  bookedKg: 5,
  minimumOrderKg: 2,
  pricePerKg: 120,
  deliveryCharge: 100,
};
const order = {
  id: "order",
  batchId: "batch",
  buyerId: "buyer",
  quantity: 5,
  pricePerKg: 120,
  deliveryCharge: 100,
  status: "Awaiting payment",
  paymentStatus: "Not paid",
};
const seed = () => ({
  sessionId: "buyer",
  users: [
    { id: "buyer", role: "buyer", verified: true },
    { id: "operator", role: "operator", verified: true },
  ],
  crops: [],
  batches: [{ ...batch }],
  orders: [{ ...order }],
});

test("quantity bounds and price estimates", () => {
  assert.equal(availableKg(batch), 5);
  assert.equal(orderTotal(order), 700);
  assert.equal(validateQuantity(batch, 1), false);
  assert.equal(validateQuantity(batch, 6), false);
  assert.equal(validateQuantity(batch, 2.5), false);
  assert.equal(validateQuantity(batch, 5), true);
});

test("demo payment reserves stock exactly once", () => {
  const state = seed();
  const paid = simulatePayment(state, "order");
  assert.equal(batchLabel(paid.batches[0]), "Sold out");
  assert.equal(paid.orders[0].status, "Confirmed");
  assert.equal(paid.orders[0].paymentStatus, "Demo paid");
  assert.equal(state.batches[0].bookedKg, 5);
  assert.throws(() => simulatePayment(paid, "order"));
});

test("sold-out harvest can be dispatched and delivered", () => {
  const paid = simulatePayment(seed(), "order");
  const operatorState = { ...paid, sessionId: "operator" };
  const dispatched = changeBatchStatus(operatorState, "batch", "Dispatched");
  assert.equal(dispatched.orders[0].status, "Dispatched");
  const delivered = changeBatchStatus(dispatched, "batch", "Delivered");
  assert.equal(delivered.orders[0].status, "Delivered");
  assert.throws(() => changeBatchStatus(delivered, "batch", "Cancelled"));
});

test("cancellation updates paid orders and blocks drafts", () => {
  const paid = simulatePayment(seed(), "order");
  const cancelled = changeBatchStatus(
    { ...paid, sessionId: "operator" },
    "batch",
    "Cancelled",
  );
  assert.equal(cancelled.orders[0].status, "Cancelled");
  assert.equal(cancelled.orders[0].paymentStatus, "Refund pending");
  assert.throws(() => changeBatchStatus(paid, "batch", "Cancelled"));
});

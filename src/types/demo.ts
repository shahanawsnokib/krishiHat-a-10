import type { CropCategory, HarvestBatch } from "@/types/harvest";

export type Role = "buyer" | "operator" | "admin";
export type BatchStatus = "Open" | "Dispatched" | "Delivered" | "Cancelled";
export type OrderStatus =
  | "Awaiting payment"
  | "Confirmed"
  | "Dispatched"
  | "Delivered"
  | "Cancelled";
export type PaymentStatus =
  | "Not paid"
  | "Demo paid"
  | "Refund pending"
  | "Demo refunded";

export interface DemoUser {
  id: string;
  name: string;
  role: Role;
  district: string;
  group?: string;
  email?: string;
  image?: string;
  phone?: string;
  address?: string;
  verified: boolean;
}

export interface Crop {
  id: string;
  name: string;
  category: CropCategory;
  season: string;
  active: boolean;
  image: string;
}

export interface DemoBatch extends HarvestBatch {
  cropId: string;
  operatorId: string;
  status: BatchStatus;
}

export interface DemoOrder {
  id: string;
  buyerId: string;
  batchId: string;
  quantity: number;
  pricePerKg: number;
  deliveryCharge: number;
  district: string;
  address: string;
  createdAt: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
}

export interface DemoState {
  sessionId: string | null;
  users: DemoUser[];
  crops: Crop[];
  batches: DemoBatch[];
  orders: DemoOrder[];
}

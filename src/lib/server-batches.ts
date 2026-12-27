import "server-only";
import type { DemoBatch } from "@/types/demo";

export type BatchPage = { batches: DemoBatch[]; total: number; page: number; totalPages: number };

export async function readBatchPage(filters: URLSearchParams): Promise<BatchPage> {
  const api = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api").replace(/\/$/, "");
  const response = await fetch(`${api}/batches?${filters}`, { cache: "no-store", signal: AbortSignal.timeout(7000) });
  if (!response.ok) throw new Error("Could not load harvests.");
  const result: BatchPage | DemoBatch[] = await response.json();
  if (Array.isArray(result)) return { batches: result, total: result.length, page: 1, totalPages: 1 };
  return result;
}

export async function readServerBatches(id: string): Promise<DemoBatch | null>;
export async function readServerBatches(): Promise<DemoBatch[]>;
export async function readServerBatches(id?: string): Promise<DemoBatch[] | DemoBatch | null> {
  if (!id) return readBatchPage(new URLSearchParams({ limit: "6", inStock: "true", sort: "latest" })).then(result => result.batches);
  const api = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api").replace(/\/$/, "");
  const response = await fetch(`${api}/batches/${encodeURIComponent(id)}`, { cache: "no-store", signal: AbortSignal.timeout(7000) });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("Could not load this harvest.");
  return await response.json();
}

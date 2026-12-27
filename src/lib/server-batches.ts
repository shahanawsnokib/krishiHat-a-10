import "server-only";
import type { DemoBatch } from "@/types/demo";

export async function readServerBatches(id: string): Promise<DemoBatch | null>;
export async function readServerBatches(): Promise<DemoBatch[]>;
export async function readServerBatches(id?: string): Promise<DemoBatch[] | DemoBatch | null> {
  const api = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api").replace(/\/$/, "");
  try {
    const response = await fetch(`${api}/batches${id ? "/" + encodeURIComponent(id) : ""}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return id ? null : [];
    return await response.json();
  } catch {
    return id ? null : [];
  }
}

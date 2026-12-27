"use client";

import { useDemo } from "@/lib/demo-store";
import { useDashboardData } from "@/lib/dashboard-api";
import type { DemoBatch } from "@/types/demo";
import { BatchEditor, OperatorBatchDetail } from "@/components/dashboard/batch-manager";
import { Panel } from "@/components/dashboard/dashboard-ui";

export function OperatorBatchPage({ id, editing = false }: { id: string; editing?: boolean }) {
  const { user } = useDemo();
  const { data, loading, error } = useDashboardData<DemoBatch[]>(user ? "/api/batches/mine" : "");
  if (!user) return null;
  if (loading) return <p role="status">Loading harvest…</p>;
  if (error) return <p role="alert">{error}</p>;
  const batch = data?.find(item => item.id === id);
  if (!batch) return <Panel title="Harvest batch not found">This batch does not belong to your farmer group.</Panel>;
  return editing ? <BatchEditor key={batch.id} user={user} batch={batch} /> : <OperatorBatchDetail id={id} batch={batch} user={user} />;
}

"use client";

import { BatchesView } from "@/components/dashboard/batch-manager";
import { useDemo } from "@/lib/demo-store";

export default function AdminBatchesPage() {
  const { user } = useDemo();
  if (!user) return null;
  return <BatchesView user={user} admin />;
}

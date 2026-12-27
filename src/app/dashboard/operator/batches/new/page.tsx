"use client";

import { BatchEditor } from "@/components/dashboard/batch-manager";
import { useDemo } from "@/lib/demo-store";

export default function CreateBatchPage() {
  const { user } = useDemo();
  if (!user) return null;
  return <BatchEditor user={user} />;
}

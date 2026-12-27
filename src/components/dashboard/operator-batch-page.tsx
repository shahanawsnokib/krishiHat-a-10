"use client";

import { useDemo } from "@/lib/demo-store";
import {
  BatchEditor,
  OperatorBatchDetail,
} from "@/components/dashboard/batch-manager";
import { Panel } from "@/components/dashboard/dashboard-ui";

export function OperatorBatchPage({
  id,
  editing = false,
}: {
  id: string;
  editing?: boolean;
}) {
  const { user, state } = useDemo();
  if (!user) return null;

  const batch = state.batches.find(
    (item) => item.id === id && item.operatorId === user.id,
  );

  if (!batch)
    return (
      <Panel title="Harvest batch not found">
        This batch does not belong to your farmer group.
      </Panel>
    );

  if (editing) return <BatchEditor key={batch.id} user={user} batch={batch} />;

  return <OperatorBatchDetail id={id} user={user} />;
}

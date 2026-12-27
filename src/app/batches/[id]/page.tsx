import { notFound } from "next/navigation";
import { readServerBatches } from "@/lib/server-batches";
import { BatchDetails } from "@/components/batch-details";

export default async function BatchDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!/^[a-f\d]{24}$/i.test(id)) return <BatchDetails id={id} />;
  const batch = await readServerBatches(id);
  if (!batch) notFound();
  return <BatchDetails id={id} serverBatch={batch} />;
}

import { BatchDetails } from "@/components/batch-details";

export default async function BatchDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <BatchDetails id={id} />;
}

import { OperatorBatchPage } from "@/components/dashboard/operator-batch-page";

export default async function EditBatchPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <OperatorBatchPage id={id} editing />;
}

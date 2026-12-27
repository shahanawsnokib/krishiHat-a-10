import { notFound } from "next/navigation";
import { PaymentResult } from "@/components/payment-result";

export default async function PaymentPage({ params, searchParams }: {
  params: Promise<{ result: string }>;
  searchParams: Promise<{ order?: string }>;
}) {
  const { result } = await params;
  const { order = "" } = await searchParams;
  if (result !== "success" && result !== "fail" && result !== "cancel") notFound();
  return <PaymentResult key={order} result={result} orderId={order} />;
}

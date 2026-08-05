import { Suspense } from "react";
import { DirectUpiStatus } from "@/components/DirectUpiStatus";

export default async function PaymentPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  return <Suspense fallback={null}><DirectUpiStatus orderId={orderId} /></Suspense>;
}


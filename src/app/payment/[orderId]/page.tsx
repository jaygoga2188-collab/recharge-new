import { Suspense } from "react";
import { CashfreePaymentStatus } from "@/components/CashfreePaymentStatus";

export default async function PaymentPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  return <Suspense fallback={null}><CashfreePaymentStatus orderId={orderId} /></Suspense>;
}

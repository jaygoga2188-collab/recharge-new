import { NextResponse } from "next/server";
import { getPaymentProviderForMode } from "@/payments/provider-factory";
import { findOrder } from "@/server/order-repository";

export async function GET(_request: Request, context: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await context.params;
  try {
    const order = await findOrder(orderId);
    if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
    const result = await getPaymentProviderForMode(order.paymentMode).getPaymentStatus(orderId);
    return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Payment status unavailable";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}


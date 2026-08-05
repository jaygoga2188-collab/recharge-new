import { NextResponse } from "next/server";
import { orderActionSchema } from "@/lib/schemas";
import { getPaymentProviderForMode } from "@/payments/provider-factory";
import { findOrder } from "@/server/order-repository";

export async function POST(request: Request) {
  try {
    const parsed = orderActionSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid payment request" }, { status: 400 });
    const order = await findOrder(parsed.data.orderId);
    if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
    const result = await getPaymentProviderForMode(order.paymentMode).initiatePayment({ orderId: order.id });
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Payment could not be started";
    return NextResponse.json({ error: message }, { status: message === "Order not found" ? 404 : 500 });
  }
}


import { NextResponse } from "next/server";
import { orderActionSchema } from "@/lib/schemas";
import { findOrder, updateOrder } from "@/server/order-repository";

export async function POST(request: Request) {
  const parsed = orderActionSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid order" }, { status: 400 });
  const order = await findOrder(parsed.data.orderId);
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  const updated = (order.paymentMode === "direct_upi" || order.paymentMode === "razorpay_qr") && (order.status === "CREATED" || order.status === "PAYMENT_APP_OPENED")
    ? await updateOrder(order.id, { status: "AWAITING_CONFIRMATION" })
    : order;
  return NextResponse.json({ order: updated });
}


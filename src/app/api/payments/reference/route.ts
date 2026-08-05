import { NextResponse } from "next/server";
import { paymentReferenceSchema } from "@/lib/schemas";
import { findOrder, updateOrder } from "@/server/order-repository";

export async function POST(request: Request) {
  const parsed = paymentReferenceSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid reference number" }, { status: 400 });
  }
  const order = await findOrder(parsed.data.orderId);
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  if (order.paymentMode !== "direct_upi" && order.paymentMode !== "razorpay_qr") return NextResponse.json({ error: "Reference submission is only available for QR/UPI payments" }, { status: 400 });
  if (["VERIFIED", "FAILED", "CANCELLED", "EXPIRED"].includes(order.status)) {
    return NextResponse.json({ error: `Order is already ${order.status.toLowerCase()}` }, { status: 409 });
  }
  const updated = await updateOrder(order.id, {
    customerUpiReference: parsed.data.reference.toUpperCase(),
    status: "CONFIRMATION_SUBMITTED",
  });
  return NextResponse.json({ order: updated });
}


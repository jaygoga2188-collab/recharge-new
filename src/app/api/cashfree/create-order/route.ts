import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { cashfreeCreateOrderSchema } from "@/lib/schemas";
import { getPlan } from "@/lib/plans";
import { createCashfreeOrder } from "@/payments/cashfree/cashfree-client";

export async function POST(request: Request) {
  try {
    const parsed = cashfreeCreateOrderSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid recharge details" }, { status: 400 });
    }

    const plan = getPlan(parsed.data.planId);
    if (!plan) return NextResponse.json({ error: "Recharge plan not found" }, { status: 404 });

    const suffix = randomBytes(4).toString("hex");
    const orderId = `re_${parsed.data.operator}_${parsed.data.mobile}_${plan.id}_${suffix}`;
    if (orderId.length > 50) throw new Error("Cashfree order ID is too long");

    const order = await createCashfreeOrder({
      orderId,
      mobile: parsed.data.mobile,
      operator: parsed.data.operator,
      plan,
    });

    if (!order.payment_link) throw new Error("Cashfree payment_link nahi mila");
    return NextResponse.json({ orderId, paymentLink: order.payment_link, amount: plan.price });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Cashfree order create nahi ho saka";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

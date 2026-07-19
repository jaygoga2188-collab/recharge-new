import { NextResponse } from "next/server";
import { getCashfreeOrder } from "@/payments/cashfree/cashfree-client";
import { getPlan } from "@/lib/plans";
import type { OperatorId } from "@/lib/plans";

const orderPattern = /^re_(jio|airtel|vi|bsnl)_(\d{10})_(.+)_([a-f0-9]{8})$/i;

export async function GET(_request: Request, { params }: { params: Promise<{ orderId: string }> }) {
  try {
    const { orderId } = await params;
    const match = orderPattern.exec(orderId);
    if (!match) return NextResponse.json({ error: "Invalid order ID" }, { status: 400 });

    const operator = match[1].toLowerCase() as OperatorId;
    const mobile = match[2];
    const planId = match[3];
    const plan = getPlan(planId);
    if (!plan) return NextResponse.json({ error: "Recharge plan not found" }, { status: 404 });

    const order = await getCashfreeOrder(orderId);
    const cashfreeStatus = String(order.order_status || "").toUpperCase();
    const orderAmount = Number(order.order_amount || 0);
    if (orderAmount !== plan.price) throw new Error("Cashfree order amount mismatch");
    const state = cashfreeStatus === "PAID"
      ? "PAID"
      : ["EXPIRED", "TERMINATED", "CANCELLED"].includes(cashfreeStatus) ? "FAILED" : "PENDING";

    return NextResponse.json({
      orderId,
      cashfreeStatus,
      state,
      amount: orderAmount,
      amountPaid: cashfreeStatus === "PAID" ? orderAmount : 0,
      mobile,
      operator,
      planId,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Payment status verify nahi ho saka";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

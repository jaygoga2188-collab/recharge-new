import { NextResponse } from "next/server";
import { getCashfreePaymentLink } from "@/payments/cashfree/cashfree-client";
import type { OperatorId } from "@/lib/plans";

const operators = new Set<OperatorId>(["jio", "airtel", "vi", "bsnl"]);

export async function GET(_request: Request, { params }: { params: Promise<{ orderId: string }> }) {
  try {
    const { orderId } = await params;
    if (!/^recharge_[a-f0-9]{16,32}$/i.test(orderId)) {
      return NextResponse.json({ error: "Invalid order ID" }, { status: 400 });
    }

    const payment = await getCashfreePaymentLink(orderId);
    const cashfreeStatus = String(payment.link_status || "").toUpperCase();
    const operatorValue = payment.link_notes?.operator as OperatorId | undefined;
    const state = cashfreeStatus === "PAID"
      ? "PAID"
      : ["EXPIRED", "CANCELLED"].includes(cashfreeStatus) ? "FAILED" : "PENDING";

    return NextResponse.json({
      orderId,
      cashfreeStatus,
      state,
      amount: Number(payment.link_amount || 0),
      amountPaid: Number(payment.link_amount_paid || 0),
      mobile: payment.link_notes?.mobile || payment.customer_details?.customer_phone || "",
      operator: operatorValue && operators.has(operatorValue) ? operatorValue : "jio",
      planId: payment.link_notes?.plan_id || "",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Payment status verify nahi ho saka";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

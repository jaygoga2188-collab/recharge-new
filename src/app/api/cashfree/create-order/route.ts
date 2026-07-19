import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { cashfreeCreateOrderSchema } from "@/lib/schemas";
import { getPlan } from "@/lib/plans";
import { CashfreeApiError, createCashfreePaymentLink, getCashfreePaymentLink } from "@/payments/cashfree/cashfree-client";

export async function POST(request: Request) {
  try {
    const parsed = cashfreeCreateOrderSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid recharge details" }, { status: 400 });
    }

    const plan = getPlan(parsed.data.planId);
    if (!plan) return NextResponse.json({ error: "Recharge plan not found" }, { status: 404 });

    const requestKey = request.headers.get("Idempotency-Key") || randomUUID();
    const idempotencyKey = /^[0-9a-f-]{36}$/i.test(requestKey) ? requestKey : randomUUID();
    const linkId = `recharge_${idempotencyKey.replaceAll("-", "")}`.slice(0, 50);

    try {
      const payment = await createCashfreePaymentLink({
        linkId,
        idempotencyKey,
        mobile: parsed.data.mobile,
        operator: parsed.data.operator,
        plan,
      });
      return NextResponse.json({ orderId: linkId, paymentLink: payment.link_url, amount: plan.price });
    } catch (error) {
      if (!(error instanceof CashfreeApiError) || error.status !== 409) throw error;
      const payment = await getCashfreePaymentLink(linkId);
      if (Number(payment.link_amount) !== plan.price) throw new Error("Duplicate order amount mismatch");
      return NextResponse.json({ orderId: linkId, paymentLink: payment.link_url, amount: plan.price });
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "Cashfree order create nahi ho saka";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

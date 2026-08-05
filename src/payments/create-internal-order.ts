import "server-only";

import { randomBytes, randomUUID } from "node:crypto";
import { getPlan } from "@/lib/plans";
import { findOrderByIdempotencyKey, saveOrder } from "@/server/order-repository";
import type { CreateOrderInput, PaymentMode, RechargeOrder } from "@/payments/types";

export async function createInternalOrder(
  input: CreateOrderInput,
  paymentMode: PaymentMode,
  merchantSnapshot?: { upiId?: string; payeeName?: string },
) {
  const existing = await findOrderByIdempotencyKey(input.idempotencyKey);
  if (existing) return existing;

  const plan = getPlan(input.planId);
  if (!plan) throw new Error("Selected recharge plan was not found");
  const now = new Date().toISOString();
  const transactionReference = paymentMode === "direct_upi"
    ? `ND${Date.now()}`
    : `RCH${Date.now().toString(36)}${randomBytes(3).toString("hex")}`.toUpperCase();
  const order: RechargeOrder = {
    id: randomUUID(),
    idempotencyKey: input.idempotencyKey,
    mobile: input.mobile,
    operator: input.operator,
    planId: plan.id,
    amount: plan.price,
    paymentMode,
    merchantUpiIdSnapshot: merchantSnapshot?.upiId,
    payeeNameSnapshot: merchantSnapshot?.payeeName,
    transactionReference,
    status: "CREATED",
    createdAt: now,
    updatedAt: now,
  };
  return saveOrder(order);
}


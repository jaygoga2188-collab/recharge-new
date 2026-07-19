import "server-only";

import { getCashfreeConfig } from "@/payments/cashfree/cashfree-config";
import type { OperatorId, RechargePlan } from "@/lib/plans";

export type CashfreeOrder = {
  order_id: string;
  order_amount: number;
  order_currency: string;
  order_status: string;
  payment_link?: string;
  customer_details?: { customer_phone?: string };
};

export class CashfreeApiError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
  }
}

async function cashfreeRequest<T>(path: string, init: RequestInit = {}) {
  const config = getCashfreeConfig();
  const response = await fetch(`${config.baseUrl}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      "x-api-version": config.apiVersion,
      "x-client-id": config.appId,
      "x-client-secret": config.secretKey,
      ...(init.headers || {}),
    },
    cache: "no-store",
  });

  const payload = await response.json().catch(() => ({})) as { message?: string } & T;
  if (!response.ok) throw new CashfreeApiError(response.status, payload.message || "Cashfree request failed");
  return payload;
}

export async function createCashfreeOrder(input: {
  orderId: string;
  mobile: string;
  operator: OperatorId;
  plan: RechargePlan;
}) {
  const config = getCashfreeConfig();
  const returnUrl = `${config.appUrl}/payment/${encodeURIComponent(input.orderId)}`;

  return cashfreeRequest<CashfreeOrder>("/orders", {
    method: "POST",
    body: JSON.stringify({
      order_id: input.orderId,
      order_amount: input.plan.price,
      order_currency: "INR",
      customer_details: {
        customer_id: `recharge_${input.mobile}`,
        customer_phone: input.mobile,
      },
      order_meta: { return_url: returnUrl },
      order_note: `Recharge ${input.mobile} - ${input.operator} - ${input.plan.id}`,
    }),
  });
}

export async function getCashfreeOrder(orderId: string) {
  return cashfreeRequest<CashfreeOrder>(`/orders/${encodeURIComponent(orderId)}`);
}

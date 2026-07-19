import "server-only";

import { getCashfreeConfig } from "@/payments/cashfree/cashfree-config";
import type { OperatorId, RechargePlan } from "@/lib/plans";

export type CashfreeLink = {
  link_id: string;
  link_url: string;
  link_status: "ACTIVE" | "PAID" | "PARTIALLY_PAID" | "EXPIRED" | "CANCELLED" | string;
  link_amount: number;
  link_amount_paid?: number;
  customer_details?: { customer_phone?: string };
  link_notes?: Record<string, string>;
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

export async function createCashfreePaymentLink(input: {
  linkId: string;
  idempotencyKey: string;
  mobile: string;
  operator: OperatorId;
  plan: RechargePlan;
}) {
  const config = getCashfreeConfig();
  const returnUrl = `${config.appUrl}/payment/${encodeURIComponent(input.linkId)}`;
  const expiry = new Date(Date.now() + 30 * 60 * 1000).toISOString();

  return cashfreeRequest<CashfreeLink>("/links", {
    method: "POST",
    headers: { "x-idempotency-key": input.idempotencyKey },
    body: JSON.stringify({
      link_id: input.linkId,
      link_amount: input.plan.price,
      link_currency: "INR",
      link_purpose: `Recharge ${input.mobile} - ${input.plan.id}`,
      link_expiry_time: expiry,
      link_partial_payments: false,
      customer_details: { customer_phone: input.mobile },
      link_meta: { return_url: returnUrl, upi_intent: true },
      link_notify: { send_sms: false, send_email: false },
      link_notes: {
        plan_id: input.plan.id,
        operator: input.operator,
        mobile: input.mobile,
      },
    }),
  });
}

export async function getCashfreePaymentLink(linkId: string) {
  return cashfreeRequest<CashfreeLink>(`/links/${encodeURIComponent(linkId)}`);
}

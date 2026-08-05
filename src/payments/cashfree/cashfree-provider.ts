import "server-only";

import { createInternalOrder } from "@/payments/create-internal-order";
import { getCashfreeConfig } from "@/payments/cashfree/cashfree-config";
import { findOrder, updateOrder } from "@/server/order-repository";
import type { PaymentProvider, PaymentStatus } from "@/payments/types";

async function cashfreeRequest(path: string, init: RequestInit = {}) {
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
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.message || "Cashfree request failed");
  return payload;
}

export const cashfreeProvider: PaymentProvider = {
  async createOrder(input) {
    getCashfreeConfig();
    return { order: await createInternalOrder(input, "cashfree") };
  },

  async initiatePayment({ orderId }) {
    const config = getCashfreeConfig();
    const order = await findOrder(orderId);
    if (!order || order.paymentMode !== "cashfree") throw new Error("Order not found");
    const linkId = `recharge_${order.transactionReference.toLowerCase()}`;
    const payload = await cashfreeRequest("/links", {
      method: "POST",
      headers: { "x-idempotency-key": order.id },
      body: JSON.stringify({
        link_id: linkId,
        link_amount: order.amount,
        link_currency: "INR",
        link_purpose: `Recharge ${order.mobile}`,
        customer_details: { customer_phone: order.mobile },
        link_meta: { return_url: config.returnUrl, notify_url: config.webhookUrl, upi_intent: true },
      }),
    });
    const updated = (await updateOrder(order.id, { status: "PAYMENT_APP_OPENED", providerReference: linkId }))!;
    return { order: updated, redirectUrl: payload.link_url, returnUrl: config.returnUrl };
  },

  async getPaymentStatus(orderId) {
    const order = await findOrder(orderId);
    if (!order || order.paymentMode !== "cashfree") throw new Error("Order not found");
    if (!order.providerReference) return { order };
    const payload = await cashfreeRequest(`/links/${encodeURIComponent(order.providerReference)}`);
    const state = String(payload.link_status || "").toUpperCase();
    let status: PaymentStatus = order.status;
    if (state === "PAID") status = "VERIFIED";
    else if (state === "EXPIRED") status = "EXPIRED";
    else if (state === "CANCELLED") status = "CANCELLED";
    const updated = status === order.status ? order : (await updateOrder(order.id, { status }))!;
    return { order: updated };
  },
};


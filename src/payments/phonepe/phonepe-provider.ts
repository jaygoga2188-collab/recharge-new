import "server-only";

import { Env, StandardCheckoutClient, StandardCheckoutPayRequest } from "@phonepe-pg/pg-sdk-node";
import { createInternalOrder } from "@/payments/create-internal-order";
import { getPhonePeConfig } from "@/payments/phonepe/phonepe-config";
import { findOrder, updateOrder } from "@/server/order-repository";
import type { PaymentProvider, PaymentStatus } from "@/payments/types";

function getClient() {
  const config = getPhonePeConfig();
  const environment = config.environment.toLowerCase() === "production" ? Env.PRODUCTION : Env.SANDBOX;
  return { config, client: StandardCheckoutClient.getInstance(config.clientId, config.clientSecret, config.clientVersion, environment) };
}

export const phonePeGatewayProvider: PaymentProvider = {
  async createOrder(input) {
    const { config } = getClient();
    return { order: await createInternalOrder(input, "phonepe_gateway", { payeeName: config.clientId }) };
  },

  async initiatePayment({ orderId }) {
    const { config, client } = getClient();
    const order = await findOrder(orderId);
    if (!order || order.paymentMode !== "phonepe_gateway") throw new Error("Order not found");
    const request = StandardCheckoutPayRequest.builder()
      .merchantOrderId(order.id)
      .amount(Math.round(order.amount * 100))
      .message(`Recharge ${order.mobile}`)
      .redirectUrl(config.redirectUrl)
      .build();
    const response = await client.pay(request);
    const updated = (await updateOrder(order.id, { status: "PAYMENT_APP_OPENED", providerReference: order.id }))!;
    return { order: updated, redirectUrl: response.redirectUrl, returnUrl: config.redirectUrl };
  },

  async getPaymentStatus(orderId) {
    const { client } = getClient();
    const order = await findOrder(orderId);
    if (!order || order.paymentMode !== "phonepe_gateway") throw new Error("Order not found");
    const response = await client.getOrderStatus(order.id);
    const state = response.state.toUpperCase();
    let status: PaymentStatus = order.status;
    if (state.includes("COMPLETED")) status = "VERIFIED";
    else if (state.includes("FAILED")) status = "FAILED";
    else if (state.includes("PENDING")) status = "AWAITING_CONFIRMATION";
    const updated = status === order.status ? order : (await updateOrder(order.id, { status }))!;
    return { order: updated };
  },
};


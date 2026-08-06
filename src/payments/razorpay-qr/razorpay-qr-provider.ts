
import "server-only";

import { createInternalOrder } from "@/payments/create-internal-order";
import { buildDirectUpiLinks } from "@/payments/direct-upi/direct-upi-link";
import { getPaytm199IntentConfig, getRazorpayQrConfig } from "@/payments/razorpay-qr/razorpay-qr-config";
import { findOrder, updateOrder } from "@/server/order-repository";
import type { PaymentProvider } from "@/payments/types";

/**
 * A merchant-supplied Razorpay QR is a scan-and-pay method, not the Razorpay
 * gateway API. It deliberately never reports a payment as successful by
 * itself; a submitted UTR/reference still requires merchant verification.
 */
export const razorpayQrProvider: PaymentProvider = {
  async createOrder(input) {
    const intentConfig = getPaytm199IntentConfig(input.planId);
    const config = getRazorpayQrConfig();
    const order = await createInternalOrder(input, "razorpay_qr", intentConfig
      ? { upiId: intentConfig.upiId, payeeName: intentConfig.payeeName }
      : { payeeName: config.merchantName });
    return { order };
  },

  async initiatePayment({ orderId }) {
    const existing = await findOrder(orderId);
    if (!existing || existing.paymentMode !== "razorpay_qr") throw new Error("Order not found");
    const order = existing.status === "CREATED"
      ? (await updateOrder(orderId, { status: "PAYMENT_APP_OPENED" }))!
      : existing;
    return {
      order,
      redirectUrl: `/payment/${order.id}`,
      returnUrl: `/payment/${order.id}`,
    };
  },

  async getPaymentStatus(orderId) {
    const order = await findOrder(orderId);
    if (!order || order.paymentMode !== "razorpay_qr") throw new Error("Order not found");
    const config = getRazorpayQrConfig(order.planId);
    const intentConfig = getPaytm199IntentConfig(order.planId);
    const links = intentConfig ? buildDirectUpiLinks(order, intentConfig) : undefined;
    return {
      order,
      paymentQrImageUrl: config.imageUrl,
      upiUri: links?.genericUpiUri,
      payeeUpiId: order.merchantUpiIdSnapshot,
      payeeName: order.payeeNameSnapshot || config.merchantName,
    };
  },
};

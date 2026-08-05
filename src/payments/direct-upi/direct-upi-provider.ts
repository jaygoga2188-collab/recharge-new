import "server-only";

import QRCode from "qrcode";
import { createInternalOrder } from "@/payments/create-internal-order";
import { buildDirectUpiLinks } from "@/payments/direct-upi/direct-upi-link";
import { getDirectUpiConfig } from "@/payments/direct-upi/direct-upi-config";
import { findOrder, updateOrder } from "@/server/order-repository";
import type { PaymentProvider } from "@/payments/types";

export const directUpiProvider: PaymentProvider = {
  async createOrder(input) {
    const config = getDirectUpiConfig();
    const order = await createInternalOrder(input, "direct_upi", { upiId: config.upiId, payeeName: config.payeeName });
    return { order };
  },

  async initiatePayment({ orderId }) {
    const config = getDirectUpiConfig();
    const existing = await findOrder(orderId);
    if (!existing || existing.paymentMode !== "direct_upi") throw new Error("Order not found");
    const order = existing.status === "CREATED"
      ? (await updateOrder(orderId, { status: "PAYMENT_APP_OPENED" }))!
      : existing;
    return { order, ...buildDirectUpiLinks(order, config) };
  },

  async getPaymentStatus(orderId) {
    const config = getDirectUpiConfig();
    const order = await findOrder(orderId);
    if (!order || order.paymentMode !== "direct_upi") throw new Error("Order not found");
    const links = buildDirectUpiLinks(order, config);
    const qrDataUrl = await QRCode.toDataURL(links.genericUpiUri, { width: 360, margin: 2, errorCorrectionLevel: "M" });
    return {
      order,
      upiUri: links.genericUpiUri,
      phonePeNativeUri: links.phonePeNativeUri,
      phonePeUri: links.phonePeUri,
      paytmUri: links.paytmUri,
      qrDataUrl,
      payeeUpiId: order.merchantUpiIdSnapshot,
      payeeName: order.payeeNameSnapshot,
    };
  },
};


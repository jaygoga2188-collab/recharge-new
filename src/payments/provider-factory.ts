import "server-only";

import { directUpiProvider } from "@/payments/direct-upi/direct-upi-provider";
import { phonePeGatewayProvider } from "@/payments/phonepe/phonepe-provider";
import { cashfreeProvider } from "@/payments/cashfree/cashfree-provider";
import { razorpayQrProvider } from "@/payments/razorpay-qr/razorpay-qr-provider";
import type { PaymentMode, PaymentProvider } from "@/payments/types";

export function getPaymentMode(): PaymentMode {
  const mode = process.env.PAYMENT_MODE || "direct_upi";
  if (mode === "direct_upi" || mode === "phonepe_gateway" || mode === "cashfree" || mode === "razorpay_qr") return mode;
  throw new Error(`Unsupported payment mode: ${mode}`);
}

export function getPaymentProvider(): PaymentProvider {
  return getPaymentProviderForMode(getPaymentMode());
}

export function getPaymentProviderForMode(mode: PaymentMode): PaymentProvider {
  switch (mode) {
    case "direct_upi":
      return directUpiProvider;
    case "phonepe_gateway":
      return phonePeGatewayProvider;
    case "cashfree":
      return cashfreeProvider;
    case "razorpay_qr":
      return razorpayQrProvider;
  }
}


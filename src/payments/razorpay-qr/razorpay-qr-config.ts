
import "server-only";

import type { DirectUpiConfig } from "@/payments/direct-upi/direct-upi-config";

const PAYTM_199_PLAN_ID = "vi-199-56";

function readImageUrl(imageUrl: string) {
  if (!imageUrl.startsWith("/") && !/^https?:\/\//i.test(imageUrl)) {
    throw new Error("RAZORPAY_QR_IMAGE_URL must be a public path or HTTPS URL");
  }
  return imageUrl;
}
export function getRazorpayQrConfig(planId?: string) {
  const isPaytm199Plan = planId === PAYTM_199_PLAN_ID;
  const defaultImageUrl = process.env.RAZORPAY_QR_IMAGE_URL?.trim() || "/payment/razorpay-qr.jpg";
  const imageUrl = isPaytm199Plan
    ? process.env.PAYTM_199_QR_IMAGE_URL?.trim() || "/payment/paytm-199-qr.jpg"
    : defaultImageUrl;

  return {
    imageUrl: readImageUrl(imageUrl),
    merchantName: process.env.RAZORPAY_QR_MERCHANT_NAME?.trim() || "eagle-recharge-N",
  };
}

/**
 * When configured, the â‚¹199 plan opens a genuine UPI payment intent instead
 * of decoding the supplied QR. Empty variables deliberately keep the existing
 * fixed-QR flow working until the merchant chooses to enable it.
 */
export function getPaytm199IntentConfig(planId?: string): DirectUpiConfig | undefined {
  if (planId !== PAYTM_199_PLAN_ID) return undefined;
  // A fixed merchant QR can contain provider-specific fields/signatures. Keep
  // QR decoding as the default so the website forwards that exact payload.
  // Server-built UPI links are opt-in only after a merchant has confirmed that
  // its VPA accepts direct UPI intent payments.
  if (process.env.PAYTM_199_USE_SERVER_INTENT?.trim().toLowerCase() !== "true") return undefined;

  const upiId = process.env.PAYTM_199_UPI_ID?.trim() || "";
  const payeeName = process.env.PAYTM_199_PAYEE_NAME?.trim() || "";
  if (!upiId && !payeeName) return undefined;
  if (!upiId || !payeeName) throw new Error("Server payment configuration missing: PAYTM_199_UPI_ID, PAYTM_199_PAYEE_NAME");
  if (!/^[\w.-]+@[\w.-]+$/.test(upiId)) throw new Error("PAYTM_199_UPI_ID is not a valid UPI ID");

  return {
    upiId,
    payeeName,
    transactionNote: process.env.PAYTM_199_TRANSACTION_NOTE?.trim() || "Recharge Payment",
    appUrl: (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, ""),
  };
}

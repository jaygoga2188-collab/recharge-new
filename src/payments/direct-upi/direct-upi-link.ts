import type { RechargeOrder } from "@/payments/types";
import type { DirectUpiConfig } from "@/payments/direct-upi/direct-upi-config";

export function buildDirectUpiLinks(order: RechargeOrder, config: DirectUpiConfig) {
  const returnUrl = `${config.appUrl}/payment/${order.id}`;
  const unavailableUrl = `${returnUrl}?phonepe_unavailable=1`;
  const upiId = order.merchantUpiIdSnapshot || config.upiId;
  const payeeName = order.payeeNameSnapshot || config.payeeName;
  const price = order.amount.toFixed(2);
  const amountPaise = Math.round(order.amount * 100);
  const params = new URLSearchParams({
    pa: upiId,
    pn: payeeName,
    am: price,
    cu: "INR",
    tn: config.transactionNote,
    tr: order.transactionReference,
  });
  const query = params.toString();
  const phonePeUri = `phonepe:upi://pay?${query}`;
  const nativePayload = {
    p2pPaymentCheckoutParams: {
      checkoutType: "COLLECT",
      initialAmount: amountPaise,
      note: {
        type: "text",
        message: config.transactionNote,
      },
      supportedInstruments: -1,
    },
    contact: {
      type: "EXTERNAL_MERCHANT",
      name: payeeName,
      vpa: upiId,
    },
  };
  const encodedNativePayload = encodeURIComponent(Buffer.from(JSON.stringify(nativePayload), "utf8").toString("base64"));
  const phonePeNativeUri = `phonepe://native?data=${encodedNativePayload}&id=p2ppayment`;
  const paytmUri = `paytmmp://cash_wallet?${query}&featuretype=money_transfer`;
  const genericUpiUri = `upi://pay?${query}`;
  const androidIntentUri = `intent://pay?${query}#Intent;scheme=phonepe;package=com.phonepe.app;S.browser_fallback_url=${encodeURIComponent(unavailableUrl)};end`;
  return { phonePeNativeUri, phonePeUri, paytmUri, genericUpiUri, androidIntentUri, returnUrl };
}


import type { OperatorId } from "@/lib/plans";

export type PaymentMode = "direct_upi" | "phonepe_gateway" | "cashfree" | "razorpay_qr";

export type PaymentStatus =
  | "CREATED"
  | "PAYMENT_APP_OPENED"
  | "AWAITING_CONFIRMATION"
  | "CONFIRMATION_SUBMITTED"
  | "VERIFIED"
  | "FAILED"
  | "CANCELLED"
  | "EXPIRED";

export type RechargeOrder = {
  id: string;
  idempotencyKey: string;
  mobile: string;
  operator: OperatorId;
  planId: string;
  amount: number;
  paymentMode: PaymentMode;
  merchantUpiIdSnapshot?: string;
  payeeNameSnapshot?: string;
  transactionReference: string;
  providerReference?: string;
  customerUpiReference?: string;
  status: PaymentStatus;
  createdAt: string;
  updatedAt: string;
};

export type CreateOrderInput = {
  mobile: string;
  operator: OperatorId;
  planId: string;
  idempotencyKey: string;
};

export type CreateOrderResult = {
  order: RechargeOrder;
};

export type InitiatePaymentInput = {
  orderId: string;
};

export type InitiatePaymentResult = {
  order: RechargeOrder;
  redirectUrl?: string;
  phonePeNativeUri?: string;
  phonePeUri?: string;
  paytmUri?: string;
  androidIntentUri?: string;
  genericUpiUri?: string;
  returnUrl: string;
};

export type PaymentStatusResult = {
  order: RechargeOrder;
  upiUri?: string;
  phonePeNativeUri?: string;
  phonePeUri?: string;
  paytmUri?: string;
  qrDataUrl?: string;
  paymentQrImageUrl?: string;
  payeeUpiId?: string;
  payeeName?: string;
};

export interface PaymentProvider {
  createOrder(input: CreateOrderInput): Promise<CreateOrderResult>;
  initiatePayment(input: InitiatePaymentInput): Promise<InitiatePaymentResult>;
  getPaymentStatus(orderId: string): Promise<PaymentStatusResult>;
}


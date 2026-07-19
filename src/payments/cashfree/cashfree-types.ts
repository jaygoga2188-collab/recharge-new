import type { OperatorId } from "@/lib/plans";

export type CashfreePaymentState = "PENDING" | "PAID" | "FAILED";

export type CashfreePaymentStatus = {
  orderId: string;
  cashfreeStatus: string;
  state: CashfreePaymentState;
  amount: number;
  amountPaid: number;
  mobile: string;
  operator: OperatorId;
  planId: string;
};

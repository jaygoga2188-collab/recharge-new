import { Check, CircleX, RotateCcw } from "lucide-react";
import type { RechargeOrder } from "@/payments/types";
import { formatPhone, getPlan, operatorLabels } from "@/lib/plans";

export function PaymentStatus({ order, onPrimary }: { order: RechargeOrder; onPrimary: () => void }) {
  const success = order.status === "VERIFIED";
  const plan = getPlan(order.planId);
  return (
    <section className={`status-content result-content ${success ? "result-success" : "result-failed"}`}>
      <div className="result-icon">{success ? <Check size={38} /> : <CircleX size={42} />}</div>
      <p className="status-label">{success ? "PAYMENT VERIFIED" : order.status.replaceAll("_", " ")}</p>
      <h1>₹{order.amount}</h1>
      <span>{success ? "Recharge payment verified for" : "Recharge process nahi hua"}</span>
      <strong>+91 {formatPhone(order.mobile)}</strong>
      <div className="result-plan"><span>{operatorLabels[order.operator]}</span><i /><span>{plan?.validity}</span><i /><span>{plan?.data}</span></div>
      <div className="reference-card"><span>Order ID</span><b>{order.id.slice(0, 8).toUpperCase()}</b><span>Transaction reference</span><b>{order.transactionReference}</b></div>
      <button className="primary-button" onClick={onPrimary}>{success ? "Recharge another number" : <><RotateCcw size={17} /> Plans par wapas jayein</>}</button>
      {!success && <p className="failure-help">Payment deducted hua ho to merchant verification se pehle recharge automatically process nahi hoga.</p>}
    </section>
  );
}


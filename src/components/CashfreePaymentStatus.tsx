"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, CircleX, LoaderCircle, RefreshCcw, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { formatPhone, getPlan, operatorLabels } from "@/lib/plans";
import type { CashfreePaymentStatus as CashfreeStatus } from "@/payments/cashfree/cashfree-types";

export function CashfreePaymentStatus({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [result, setResult] = useState<CashfreeStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      const response = await fetch(`/api/cashfree/status/${encodeURIComponent(orderId)}`, { cache: "no-store" });
      const payload = await response.json() as CashfreeStatus & { error?: string };
      if (!response.ok) throw new Error(payload.error || "Payment status available nahi hai");
      setResult(payload);
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Payment status available nahi hai");
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => { void refresh(); }, [refresh]);
  useEffect(() => {
    if (result?.state !== "PENDING") return;
    const timer = window.setInterval(() => void refresh(), 4000);
    return () => window.clearInterval(timer);
  }, [refresh, result?.state]);

  const plan = useMemo(() => result ? getPlan(result.planId) : undefined, [result]);

  if (loading) {
    return <AppShell className="status-shell"><div className="payment-page-loader"><LoaderCircle className="spin" /><p>Cashfree payment verify ho rahi hai...</p></div></AppShell>;
  }

  if (!result) {
    return <AppShell className="status-shell"><section className="status-load-error"><h1>Payment details nahi mili</h1><p>{error}</p><button className="primary-button" onClick={() => void refresh()}>Dobara check karein</button></section></AppShell>;
  }

  const success = result.state === "PAID";
  const failed = result.state === "FAILED";

  return (
    <AppShell className="status-shell">
      <header className="status-header">
        <button onClick={() => router.push("/")} aria-label="Back"><ArrowLeft size={20} /></button>
        <strong>Cashfree payment status</strong><span />
      </header>
      <section className={`status-content result-content ${success ? "result-success" : failed ? "result-failed" : "processing-content"}`}>
        <div className="result-icon">
          {success ? <Check size={38} /> : failed ? <CircleX size={42} /> : <LoaderCircle className="spin" size={38} />}
        </div>
        <p className="status-label">{success ? "PAYMENT VERIFIED" : failed ? result.cashfreeStatus : "VERIFYING PAYMENT"}</p>
        <h1>₹{result.amount}</h1>
        <span>{success ? "Cashfree ne payment PAID verify ki hai" : failed ? "Payment complete nahi hua" : "Cashfree se final status check ho raha hai"}</span>
        {result.mobile && <strong>+91 {formatPhone(result.mobile)}</strong>}
        <div className="result-plan"><span>{operatorLabels[result.operator]}</span><i /><span>{plan?.validity || "Recharge"}</span><i /><span>{plan?.data || "INR"}</span></div>
        <div className="reference-card"><span>Cashfree order</span><b>{result.orderId}</b><span>Provider status</span><b>{result.cashfreeStatus}</b></div>
        {result.state === "PENDING" ? (
          <button className="primary-button" onClick={() => void refresh()}><RefreshCcw size={17} /> Status Dobara Check Karein</button>
        ) : (
          <button className="primary-button" onClick={() => router.push("/")}>{success ? "Recharge another number" : "Plans par wapas jayein"}</button>
        )}
        {error && <p className="payment-page-error" role="alert">{error}</p>}
        <div className="payment-disclaimer"><ShieldCheck /> Recharge sirf Cashfree status PAID hone ke baad process hoga.</div>
      </section>
    </AppShell>
  );
}

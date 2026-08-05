"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Check, Clipboard, LoaderCircle, QrCode, ShieldCheck, Smartphone, X } from "lucide-react";
import type { PaymentStatusResult } from "@/payments/types";
import { AppShell } from "@/components/AppShell";
import { PaymentStatus } from "@/components/PaymentStatus";
import { RazorpayAppSelector } from "@/components/RazorpayAppSelector";
import { formatPhone, getPlan } from "@/lib/plans";

export function DirectUpiStatus({ orderId }: { orderId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [result, setResult] = useState<PaymentStatusResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [fallbackOpen, setFallbackOpen] = useState(searchParams.get("phonepe_unavailable") === "1");

  const refresh = useCallback(async () => {
    try {
      const response = await fetch(`/api/payments/${orderId}`, { cache: "no-store" });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Payment status available nahi hai");
      setResult(payload);
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Payment status available nahi hai");
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    void fetch("/api/payments/returned", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId }),
    }).finally(() => void refresh());
  }, [orderId, refresh]);

  useEffect(() => {
    if (!result || result.order.paymentMode === "direct_upi" || ["VERIFIED", "FAILED", "CANCELLED", "EXPIRED"].includes(result.order.status)) return;
    const timer = window.setInterval(() => void refresh(), 3500);
    return () => window.clearInterval(timer);
  }, [refresh, result]);

  const plan = useMemo(() => result ? getPlan(result.order.planId) : undefined, [result]);

  const submitReference = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError("");
    try {
      const response = await fetch("/api/payments/reference", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, reference }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Reference submit nahi hua");
      await refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Reference submit nahi hua");
    } finally {
      setSubmitting(false);
    }
  };

  const copyUpiId = async () => {
    if (!result?.payeeUpiId) return;
    await navigator.clipboard.writeText(result.payeeUpiId);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const initiateAgain = async () => {
    const response = await fetch("/api/payments/initiate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId }),
    });
    const payment = await response.json();
    if (!response.ok) {
      setError(payment.error || "Payment app open nahi hua");
      return;
    }
    setFallbackOpen(false);
    const target = /Android/i.test(navigator.userAgent) ? payment.phonePeNativeUri : payment.phonePeUri;
    if (target) window.location.assign(target);
  };

  if (loading) {
    return <AppShell className="status-shell"><div className="payment-page-loader"><LoaderCircle className="spin" /><p>Payment details load ho rahi hain...</p></div></AppShell>;
  }

  if (!result) {
    return <AppShell className="status-shell"><section className="status-load-error"><h1>Payment details nahi mili</h1><p>{error}</p><button className="primary-button" onClick={() => void refresh()}>Dobara check karein</button></section></AppShell>;
  }

  const order = result.order;
  const isRazorpayQr = order.paymentMode === "razorpay_qr";
  if (["VERIFIED", "FAILED", "CANCELLED", "EXPIRED"].includes(order.status)) {
    return <AppShell className="status-shell"><header className="status-header"><button onClick={() => router.push("/")}><ArrowLeft /></button><strong>Payment status</strong><span /></header><PaymentStatus order={order} onPrimary={() => router.push("/")} /></AppShell>;
  }

  return (
    <AppShell className="status-shell direct-status-shell">
      <header className="status-header"><button onClick={() => router.push(`/plans?mobile=${order.mobile}&operator=${order.operator}`)} aria-label="Back"><ArrowLeft size={20} /></button><strong>Payment status</strong><span /></header>
      <section className="direct-status-content">
        <div className={`awaiting-icon ${order.status === "CONFIRMATION_SUBMITTED" ? "submitted" : ""}`}>
          {order.status === "CONFIRMATION_SUBMITTED" ? <Check /> : <Smartphone />}
        </div>
        <p className="status-label">{order.status.replaceAll("_", " ")}</p>
        <h1>₹{order.amount}</h1>
        <strong>+91 {formatPhone(order.mobile)} • {plan?.validity} • {plan?.data}</strong>

        {order.status === "CONFIRMATION_SUBMITTED" ? (
          <div className="verification-message"><ShieldCheck /><div><b>Verification ke liye submit ho gaya</b><span>Reference: {order.customerUpiReference}</span></div></div>
        ) : (
          <div className="manual-note">
            <b>Payment complete karne ke baad transaction/reference number submit karein.</b>
            <span>Payment verify hone ke baad recharge process hoga.</span>
          </div>
        )}

        {isRazorpayQr && (result.paymentQrImageUrl || result.upiUri) && order.status !== "CONFIRMATION_SUBMITTED" && (
          <RazorpayAppSelector
            qrImageUrl={result.paymentQrImageUrl}
            upiUri={result.upiUri}
            amount={order.amount}
          />
        )}

        {!isRazorpayQr && (result.paymentQrImageUrl || result.qrDataUrl) && (
          <section className="desktop-qr-card">
            <div className="qr-heading"><QrCode /><div><b>{order.paymentMode === "razorpay_qr" ? "Razorpay QR se pay karein" : "UPI QR se pay karein"}</b><span>Apne UPI app se scan karke exact ₹{order.amount} pay karein</span></div></div>
            <img src={result.paymentQrImageUrl || result.qrDataUrl} alt={`₹${order.amount} payment QR code`} width="240" height="240" />
            <strong>₹{order.amount}</strong>
          </section>
        )}

        {result.payeeUpiId && (
          <div className="upi-copy-row"><div><span>Receiving UPI ID</span><b>{result.payeeUpiId}</b><small>{result.payeeName}</small></div><button onClick={copyUpiId}>{copied ? <Check /> : <Clipboard />} {copied ? "Copied" : "Copy UPI ID"}</button></div>
        )}

        {(order.paymentMode === "direct_upi" || order.paymentMode === "razorpay_qr") && order.status !== "CONFIRMATION_SUBMITTED" && (
          <>
            {order.paymentMode === "direct_upi" && <button className="mobile-phonepe-again" onClick={() => void initiateAgain()}>PhonePe Dobara Open Karein</button>}
            <form className="reference-form" onSubmit={submitReference}>
              <label htmlFor="upi-reference">Transaction / UPI reference number</label>
              <input id="upi-reference" value={reference} onChange={(event) => setReference(event.target.value.replace(/[^A-Za-z0-9-]/g, "").slice(0, 40))} inputMode="numeric" autoComplete="off" placeholder="Example: 425612345678" />
              <button className="primary-button" disabled={submitting || reference.length < 6}>{submitting ? <><LoaderCircle className="spin" size={17} /> Submit ho raha hai</> : "Reference Submit Karein"}</button>
            </form>
          </>
        )}
        {error && <p className="payment-page-error" role="alert">{error}</p>}
        <div className="payment-disclaimer"><ShieldCheck /> Payment open/return ko success nahi maana jata. Verification ke baad hi recharge hoga.</div>
      </section>

      {fallbackOpen && order.paymentMode === "direct_upi" && (
        <div className="sheet-layer">
          <div className="sheet-backdrop" />
          <section className="bottom-sheet phonepe-fallback" role="dialog" aria-modal="true">
            <button className="sheet-close" onClick={() => setFallbackOpen(false)} aria-label="Close"><X /></button>
            <h2>PhonePe Open Nahi Hua</h2>
            <button className="primary-button" onClick={() => void initiateAgain()}>PhonePe Dobara Open Karein</button>
            <button className="text-button" onClick={() => router.push(`/plans?mobile=${order.mobile}&operator=${order.operator}`)}>Plans Par Wapas Jayein</button>
          </section>
        </div>
      )}
    </AppShell>
  );
}


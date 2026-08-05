"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, LoaderCircle, Smartphone, X } from "lucide-react";
import type { OperatorId, RechargePlan } from "@/lib/plans";

type LaunchResult = {
  order: { id: string };
  redirectUrl?: string;
  phonePeNativeUri?: string;
  phonePeUri?: string;
  androidIntentUri?: string;
};

export function DirectPaymentLauncher({
  plan,
  mobile,
  operator,
  onClose,
}: {
  plan: RechargePlan | null;
  mobile: string;
  operator: OperatorId;
  onClose: () => void;
}) {
  const router = useRouter();
  const started = useRef(false);
  const appWasHidden = useRef(false);
  const launchRef = useRef<LaunchResult | null>(null);
  const [launch, setLaunch] = useState<LaunchResult | null>(null);
  const [fallbackOpen, setFallbackOpen] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!plan || started.current) return;
    started.current = true;
    let fallbackTimer: number | undefined;

    const markReturned = async (orderId: string) => {
      await fetch("/api/payments/returned", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId }),
      }).catch(() => undefined);
      router.push(`/payment/${orderId}`);
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") appWasHidden.current = true;
      const currentLaunch = launchRef.current;
      if (document.visibilityState === "visible" && appWasHidden.current && currentLaunch?.order.id) {
        void markReturned(currentLaunch.order.id);
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    const begin = async () => {
      try {
        const idempotencyKey = crypto.randomUUID();
        const orderResponse = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json", "Idempotency-Key": idempotencyKey },
          body: JSON.stringify({ mobile, operator, planId: plan.id, idempotencyKey }),
        });
        const orderPayload = await orderResponse.json();
        if (!orderResponse.ok) throw new Error(orderPayload.error || "Order create nahi ho saka");

        const initiateResponse = await fetch("/api/payments/initiate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId: orderPayload.order.id }),
        });
        const payment = await initiateResponse.json() as LaunchResult & { error?: string };
        if (!initiateResponse.ok) throw new Error(payment.error || "Payment start nahi ho saka");
        launchRef.current = payment;
        setLaunch(payment);

        if (payment.redirectUrl) {
          window.location.assign(payment.redirectUrl);
          return;
        }

        const mobileDevice = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
        if (!mobileDevice) {
          router.push(`/payment/${payment.order.id}`);
          return;
        }

        const target = /Android/i.test(navigator.userAgent)
          ? payment.phonePeNativeUri
          : payment.phonePeUri;
        if (!target) throw new Error("PhonePe link available nahi hai");
        window.location.assign(target);
        fallbackTimer = window.setTimeout(() => {
          if (!appWasHidden.current && document.visibilityState === "visible") setFallbackOpen(true);
        }, 2200);
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Payment start nahi ho saka");
      }
    };

    void begin();
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (fallbackTimer) window.clearTimeout(fallbackTimer);
    };
  }, [mobile, operator, plan, router]);

  const openPhonePe = () => {
    if (!launch) return;
    setFallbackOpen(false);
    appWasHidden.current = false;
    const target = /Android/i.test(navigator.userAgent) ? launch.phonePeNativeUri : launch.phonePeUri;
    if (target) window.location.assign(target);
  };

  if (!plan) return null;

  return (
    <div className="launch-layer" role="status" aria-live="polite">
      <section className="launch-card">
        {error ? <AlertTriangle size={34} color="#ff777d" /> : <Smartphone size={35} color="#d81aff" />}
        <h2>{error ? "Payment start nahi hua" : "PhonePe open ho raha hai"}</h2>
        <p>{error || `₹${plan.price} ka secure payment request ban raha hai...`}</p>
        {!error && <LoaderCircle className="spin" size={25} />}
        {error && <button className="primary-button" onClick={onClose}>Plans Par Wapas Jayein</button>}
      </section>

      {fallbackOpen && (
        <div className="sheet-layer">
          <div className="sheet-backdrop" />
          <section className="bottom-sheet phonepe-fallback" role="dialog" aria-modal="true" aria-labelledby="fallback-title">
            <button className="sheet-close" onClick={() => setFallbackOpen(false)} aria-label="Close"><X size={20} /></button>
            <AlertTriangle size={31} />
            <h2 id="fallback-title">PhonePe Open Nahi Hua</h2>
            <p>PhonePe installed nahi hai ya browser ne app opening block kar di.</p>
            <button className="primary-button" onClick={openPhonePe}>PhonePe Dobara Open Karein</button>
            <button className="text-button" onClick={onClose}>Plans Par Wapas Jayein</button>
          </section>
        </div>
      )}
    </div>
  );
}


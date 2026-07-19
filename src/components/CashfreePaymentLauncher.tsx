"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, ExternalLink, LoaderCircle } from "lucide-react";
import type { OperatorId, RechargePlan } from "@/lib/plans";

export function CashfreePaymentLauncher({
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
  const started = useRef(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!plan || started.current) return;
    started.current = true;

    const begin = async () => {
      try {
        const response = await fetch("/api/cashfree/create-order", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Idempotency-Key": crypto.randomUUID(),
          },
          body: JSON.stringify({ mobile, operator, planId: plan.id }),
        });
        const payload = await response.json() as { paymentLink?: string; error?: string };
        if (!response.ok || !payload.paymentLink) {
          throw new Error(payload.error || "Cashfree payment link nahi mila");
        }
        window.location.assign(payload.paymentLink);
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Payment start nahi ho saka");
      }
    };

    void begin();
  }, [mobile, operator, plan]);

  if (!plan) return null;

  return (
    <div className="launch-layer" role="status" aria-live="polite">
      <section className="launch-card">
        {error ? <AlertTriangle size={34} color="#DC2626" /> : <ExternalLink size={35} color="#5F259F" />}
        <h2>{error ? "Payment start nahi hua" : "Cashfree checkout open ho raha hai"}</h2>
        <p>{error || `₹${plan.price} ka secure hosted payment link ban raha hai...`}</p>
        {!error && <LoaderCircle className="spin" size={25} />}
        {error && <button className="primary-button" onClick={onClose}>Plans Par Wapas Jayein</button>}
      </section>
    </div>
  );
}

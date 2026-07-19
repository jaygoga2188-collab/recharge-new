"use client";

import { ExternalLink, LoaderCircle, X } from "lucide-react";
import type { RechargePlan } from "@/lib/plans";

export function CashfreePaymentLauncher({
  plan,
  onClose,
}: {
  plan: RechargePlan | null;
  onClose: () => void;
}) {
  if (!plan) return null;

  return (
    <div className="launch-layer" role="status" aria-live="polite">
      <section className="launch-card">
        <button className="launch-close" onClick={onClose} aria-label="Close"><X size={18} /></button>
        <div className="launch-ready-icon"><ExternalLink size={29} /></div>
        <h2>Payment ke liye browser open ho raha hai</h2>
        <p>₹{plan.price} ka secure Cashfree payment page naye browser mein khulega.</p>
        <LoaderCircle className="spin" size={25} />
        <small className="launch-help">Browser khulne ke baad payment wahi complete karein.</small>
      </section>
    </div>
  );
}

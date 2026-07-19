"use client";

import { RadioTower } from "lucide-react";

const messages = ["Connecting to network...", "Personalising offers for you...", "Applying exclusive discounts..."];

export function LoadingSkeleton({ stage = 0 }: { stage?: number }) {
  return (
    <section className="fetching-screen" aria-live="polite" aria-busy="true">
      <div className="radio-orbit"><RadioTower size={24} /></div>
      <h1>Fetching Best Plans</h1>
      <p>Cheapest Recharge • Best Recharge Deals</p>
      <div className="loading-copy">{messages[Math.min(stage, messages.length - 1)]}</div>
      <div className="progress-track"><span style={{ width: `${32 + stage * 31}%` }} /></div>
      <small>🔒 100% Safe • Secure Payment</small>
    </section>
  );
}

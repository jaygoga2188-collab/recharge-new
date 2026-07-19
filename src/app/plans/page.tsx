"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, CircleUserRound, ShieldCheck, Smartphone } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { RechargePlanCard } from "@/components/RechargePlanCard";
import { CashfreePaymentLauncher } from "@/components/CashfreePaymentLauncher";
import type { OperatorId, RechargePlan } from "@/lib/plans";
import { formatPhone, operatorLabels } from "@/lib/plans";

function PlansContent() {
  const router = useRouter();
  const params = useSearchParams();
  const mobile = params.get("mobile") || "";
  const rawOperator = params.get("operator") || "vi";
  const operator = (["jio", "airtel", "vi", "bsnl"].includes(rawOperator) ? rawOperator : "vi") as OperatorId;
  const [items, setItems] = useState<RechargePlan[]>([]);
  const [stage, setStage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState<RechargePlan | null>(null);
  const [seconds, setSeconds] = useState(14 * 60 + 59);

  useEffect(() => {
    if (!/^[6-9]\d{9}$/.test(mobile)) {
      router.replace("/");
      return;
    }
    const stageTimer = window.setInterval(() => setStage((value) => Math.min(value + 1, 2)), 850);
    const minimumDelay = new Promise((resolve) => window.setTimeout(resolve, 2600));
    Promise.all([
      fetch("/api/plans", { cache: "no-store" }).then((response) => response.json()),
      minimumDelay,
    ]).then(([payload]) => {
      setItems(payload.plans || []);
      setLoading(false);
      window.clearInterval(stageTimer);
    }).catch(() => {
      setItems([]);
      setLoading(false);
      window.clearInterval(stageTimer);
    });
    return () => window.clearInterval(stageTimer);
  }, [mobile, router]);

  useEffect(() => {
    if (loading) return;
    const timer = window.setInterval(() => setSeconds((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [loading]);

  const countdown = useMemo(() => `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`, [seconds]);

  const startPayment = (plan: RechargePlan) => {
    setSelectedPlan(plan);
    const checkoutUrl = `/checkout?mobile=${encodeURIComponent(mobile)}&operator=${encodeURIComponent(operator)}&planId=${encodeURIComponent(plan.id)}`;

    // Website Android WebView ke andar ho to system/default browser launch karne ki
    // koshish karein. Agar wrapper intent URLs handle nahi karta, fallback URL isi
    // checkout ko current WebView mein khol dega.
    const userAgent = navigator.userAgent;
    const isAndroidWebView = /Android/i.test(userAgent) && (/\bwv\b/i.test(userAgent) || /Version\/4\.0/i.test(userAgent));
    if (isAndroidWebView) {
      const absoluteCheckoutUrl = new URL(checkoutUrl, window.location.origin);
      const browserIntent = `intent://${absoluteCheckoutUrl.host}${absoluteCheckoutUrl.pathname}${absoluteCheckoutUrl.search}#Intent;scheme=${absoluteCheckoutUrl.protocol.slice(0, -1)};action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;S.browser_fallback_url=${encodeURIComponent(absoluteCheckoutUrl.toString())};end`;
      window.location.assign(browserIntent);
      return;
    }

    const browserWindow = window.open(checkoutUrl, "_blank");
    if (browserWindow) {
      browserWindow.opener = null;
    } else {
      window.location.assign(checkoutUrl);
    }
  };

  if (loading) return <AppShell><LoadingSkeleton stage={stage} /></AppShell>;

  return (
    <AppShell className="plans-shell">
      <header className="plans-header">
        <button onClick={() => router.push("/")} aria-label="Back"><ArrowLeft size={21} /></button>
        <div><h1>Recharge New</h1><span>Secure Cashfree Payment</span></div>
        <CircleUserRound size={26} />
      </header>

      <section className="recipient-banner">
        <div className="tiny-phone" aria-hidden="true"><Smartphone size={21} /></div>
        <div><span>Recharge in Progress</span><strong>Recharge for:<br />{mobile}</strong></div>
        <button onClick={() => router.push("/")}>Change</button>
      </section>
      <div className="ending-strip"><b><i className="live-dot" aria-hidden="true" />LIVE</b><strong>Offer Ending Soon!</strong><span className="ending-timer">◷ {countdown}</span></div>
      <section className="secure-recharge"><div className="secure-shield-pulse" aria-hidden="true"><ShieldCheck size={20} /></div><div><strong>100% Secure Recharge</strong><span>Each customer can recharge once • Payment is secure</span></div><b>✓ Verified</b></section>
      <div className="amazing-title"><strong>│ 🔥 Amazing Offers</strong><span>Limited Time</span></div>

      <div className="plans-grid">
        {items.map((plan) => <RechargePlanCard key={plan.id} plan={plan} onSelect={startPayment} />)}
      </div>

      {items.length === 0 && <div className="plans-error"><h2>Plans are taking longer to load</h2><button className="primary-button" onClick={() => location.reload()}>Try again</button></div>}
      <CashfreePaymentLauncher plan={selectedPlan} onClose={() => setSelectedPlan(null)} />
      <div className="desktop-plan-note">Recharge for +91 {formatPhone(mobile)} • {operatorLabels[operator]} prepaid</div>
    </AppShell>
  );
}

export default function PlansPage() {
  return <Suspense fallback={<AppShell><LoadingSkeleton stage={0} /></AppShell>}><PlansContent /></Suspense>;
}

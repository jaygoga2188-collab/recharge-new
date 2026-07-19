"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, ExternalLink, LoaderCircle } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { AppShell } from "@/components/AppShell";

export function CashfreeBrowserRedirect() {
  const params = useSearchParams();
  const [error, setError] = useState("");
  const [localDemo, setLocalDemo] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const begin = async () => {
      try {
        const mobile = params.get("mobile") || "";
        const operator = params.get("operator") || "";
        const planId = params.get("planId") || "";

        if (!/^[6-9]\d{9}$/.test(mobile) || !["jio", "airtel", "vi", "bsnl"].includes(operator) || !planId) {
          throw new Error("Recharge details sahi nahi hain");
        }

        // Local preview: final redirect dikhe, lekin real Cashfree order create na ho.
        if (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") {
          setLocalDemo(true);
          await new Promise((resolve) => window.setTimeout(resolve, 1200));
          if (!cancelled) window.location.replace("https://payments.cashfree.com/");
          return;
        }

        const response = await fetch("/api/cashfree/create-order", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Idempotency-Key": crypto.randomUUID(),
          },
          body: JSON.stringify({ mobile, operator, planId }),
        });
        const payload = await response.json() as { paymentLink?: string; error?: string };
        if (!response.ok || !payload.paymentLink) {
          throw new Error(payload.error || "Cashfree payment link nahi mila");
        }
        if (!cancelled) window.location.replace(payload.paymentLink);
      } catch (cause) {
        if (!cancelled) setError(cause instanceof Error ? cause.message : "Payment start nahi ho saka");
      }
    };

    void begin();
    return () => {
      cancelled = true;
    };
  }, [params]);

  return (
    <AppShell className="status-shell">
      <main className="browser-redirect-page">
        {error ? <AlertTriangle size={46} color="#DC2626" /> : <div className="launch-ready-icon"><ExternalLink size={31} /></div>}
        <h1>{error ? "Payment start nahi hua" : "Payment ke liye browser open ho raha hai"}</h1>
        <p>{error || "Cashfree ka secure payment page abhi open hoga..."}</p>
        {!error && <LoaderCircle className="spin" size={27} />}
        {error && <button className="primary-button" onClick={() => window.close()}>Wapas Jayein</button>}
        {!error && localDemo && <small>Local demo mein real order create nahi hoga.</small>}
      </main>
    </AppShell>
  );
}

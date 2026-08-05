"use client";

import { BadgeCheck, ChevronRight, Landmark, LoaderCircle, MessageCircle, ShieldCheck, WalletCards } from "lucide-react";
import { useState, type ReactNode } from "react";

type UpiAppId = "gpay" | "phonepe" | "paytm" | "bhim" | "whatsapp" | "upi";
type BarcodeDetectorResult = { rawValue?: string };
type BarcodeDetectorInstance = { detect: (source: ImageBitmapSource) => Promise<BarcodeDetectorResult[]> };
type BarcodeDetectorConstructor = new (options: { formats: string[] }) => BarcodeDetectorInstance;

type UpiApp = { id: UpiAppId; label: string; subtitle: string; packageName: string; className: string; logo: ReactNode };
type DirectAppLinks = {
  phonePeNativeUri?: string;
  phonePeUri?: string;
  paytmUri?: string;
  genericUpiUri?: string;
};

const UPI_APPS: UpiApp[] = [
  { id: "gpay", label: "Google Pay", subtitle: "Fast UPI payment", packageName: "com.google.android.apps.nbu.paisa.user", className: "gpay", logo: <img src="/assets/payment-logos/google-pay.svg" alt="Google Pay" /> },
  { id: "phonepe", label: "PhonePe", subtitle: "Pay securely", packageName: "com.phonepe.app", className: "phonepe", logo: <img src="/assets/payment-logos/phonepe.png" alt="PhonePe" /> },
  { id: "paytm", label: "Paytm", subtitle: "UPI payment", packageName: "net.one97.paytm", className: "paytm", logo: <img src="/assets/payment-logos/paytm.png" alt="Paytm" /> },
  { id: "bhim", label: "BHIM UPI", subtitle: "Government UPI app", packageName: "in.org.npci.upiapp", className: "bhim", logo: <img src="/assets/payment-logos/bhim.svg" alt="BHIM UPI" /> },
  { id: "whatsapp", label: "WhatsApp Pay", subtitle: "Pay on WhatsApp", packageName: "com.whatsapp", className: "whatsapp", logo: <MessageCircle size={24} strokeWidth={2.6} /> },
  { id: "upi", label: "Other UPI app", subtitle: "Choose any installed app", packageName: "", className: "upi", logo: <Landmark size={24} strokeWidth={2.2} /> },
];

async function readUpiUri(qrImageUrl: string) {
  const Detector = (window as Window & { BarcodeDetector?: BarcodeDetectorConstructor }).BarcodeDetector;
  if (!Detector) throw new Error("QR auto-read is not available in this browser. Please use Chrome on Android and tap the app again.");
  const image = new Image();
  image.src = qrImageUrl;
  await image.decode();
  const codes = await new Detector({ formats: ["qr_code"] }).detect(image);
  const value = codes[0]?.rawValue?.trim() || "";
  if (!value.startsWith("upi://pay?")) throw new Error("Payment QR could not be read. Please try again in Chrome on Android.");
  return value;
}

function buildAppUrl(upiUri: string, app: UpiApp, directLinks?: DirectAppLinks) {
  if (directLinks) {
    if (app.id === "gpay" || app.id === "phonepe") {
      const phonePeTarget = /Android/i.test(navigator.userAgent)
        ? directLinks.phonePeNativeUri
        : directLinks.phonePeUri;
      if (phonePeTarget) return phonePeTarget;
    }
    if (app.id === "paytm" && directLinks.paytmUri) return directLinks.paytmUri;
    if (directLinks.genericUpiUri) return directLinks.genericUpiUri;
  }
  const query = upiUri.split("?")[1] || "";
  // PhonePe's native payment URI matches the genuine in-app “Proceed to Pay”
  // flow. It avoids routing a PhonePe selection through Android's generic
  // intent wrapper.
  if (app.id === "phonepe") return `phonepe://pay?${query}`;
  if (/Android/i.test(navigator.userAgent)) {
    if (!app.packageName) return upiUri;
    return `intent://pay?${query}#Intent;scheme=upi;package=${app.packageName};S.browser_fallback_url=${encodeURIComponent(upiUri)};end`;
  }
  if (app.id === "gpay") return `tez://upi/pay?${query}`;
  if (app.id === "paytm") return `paytmmp://upi/pay?${query}`;
  return upiUri;
}

export function RazorpayAppSelector({
  qrImageUrl,
  upiUri: suppliedUpiUri,
  amount,
  directLinks,
}: {
  qrImageUrl?: string;
  upiUri?: string;
  amount: number;
  directLinks?: DirectAppLinks;
}) {
  const [opening, setOpening] = useState<UpiAppId | null>(null);
  const [error, setError] = useState("");

  const openApp = async (app: UpiApp) => {
    if (!/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
      setError("Please continue from a mobile phone with your UPI app installed.");
      return;
    }
    setError("");
    setOpening(app.id);
    try {
      // Keep the merchant QR payload completely untouched. Some merchant QR
      // addresses reject client-modified amount/reference fields in Paytm.
      const upiUri = suppliedUpiUri || (qrImageUrl ? await readUpiUri(qrImageUrl) : "");
      if (!upiUri) throw new Error("Payment details could not be loaded. Please try again.");
      window.location.assign(buildAppUrl(upiUri, app, directLinks));
      window.setTimeout(() => setOpening(null), 1800);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "UPI app could not be opened. Please try again.");
      setOpening(null);
    }
  };

  return (
    <section className="payment-app-page" aria-label="Select payment app">
      <header className="payment-app-page__header"><strong>eagle-recharge-N</strong><span><ShieldCheck size={15} /> Secure payments</span></header>
      <div className="payment-app-page__body">
        <div className="payment-app-page__intro"><span className="payment-app-page__badge"><WalletCards size={19} /></span><div><h2>Select payment app</h2><p>Choose your preferred UPI app to continue</p></div></div>
        <div className="payment-amount"><span>Total to pay</span><strong>₹{amount}</strong><small>Recharge order is securely protected</small></div>
        <div className="payment-app-page__label"><span>UPI APPS</span><i /></div>
        <div className="payment-app-list">
          {UPI_APPS.map((app) => (
            <button key={app.id} type="button" className={`payment-app-card ${app.className}`} onClick={() => void openApp(app)} disabled={opening !== null}>
              <i className="payment-app-card__logo">{opening === app.id ? <LoaderCircle className="spin" size={22} /> : app.logo}</i>
              <span><b>{opening === app.id ? `Opening ${app.label}...` : app.label}</b><small>{app.subtitle}</small></span>
              <ChevronRight size={19} aria-hidden="true" />
            </button>
          ))}
        </div>
        {error && <p className="payment-page-error" role="alert">{error}</p>}
        <div className="payment-app-page__trust"><BadgeCheck size={16} /><span>Pay only after checking amount and merchant details in your UPI app.</span></div>
      </div>
    </section>
  );
}


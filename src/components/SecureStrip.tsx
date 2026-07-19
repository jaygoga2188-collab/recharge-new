import { ShieldCheck } from "lucide-react";

export function SecureStrip() {
  return (
    <div className="secure-strip">
      <ShieldCheck size={15} fill="currentColor" />
      <b>100% Safe &amp; Secure</b>
      <span>Payments by</span>
      <strong>Cashfree</strong>
    </div>
  );
}

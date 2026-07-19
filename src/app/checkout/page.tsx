import { Suspense } from "react";
import { CashfreeBrowserRedirect } from "@/components/CashfreeBrowserRedirect";

export default function CheckoutPage() {
  return <Suspense fallback={null}><CashfreeBrowserRedirect /></Suspense>;
}

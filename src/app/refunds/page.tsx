import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { Header } from "@/components/Header";

export default function RefundsPage() {
  const email = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "support@example.com";
  return (
    <AppShell><Header compact /><main className="legal-page"><h1>Refunds and Cancellations</h1><p>Payment fail ho aur amount debit ho jaye to bank/Cashfree reversal timeline apply hogi.</p><p>Successful recharge normally cancel nahi ki ja sakti. Recharge process na ho to order ID aur payment details ke saath support se contact karein.</p><p>Refund eligibility payment aur recharge verification ke baad decide hogi.</p><a href={`mailto:${email}`}>{email}</a><Link href="/">Home par wapas jayein</Link></main></AppShell>
  );
}

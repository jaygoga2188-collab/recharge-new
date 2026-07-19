import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { Header } from "@/components/Header";

export default function TermsPage() {
  return (
    <AppShell><Header compact /><main className="legal-page"><h1>Terms and Conditions</h1><p>Recharge request customer ke selected mobile number, operator aur plan ke basis par process hoti hai.</p><p>Payment Cashfree ke hosted page par complete hota hai. Recharge tabhi process hoga jab Cashfree server payment ko PAID verify kare.</p><p>Galat mobile number ya operator enter karne ki responsibility customer ki hogi. Payment details, OTP ya UPI PIN is website par collect nahi kiye jaate.</p><Link href="/">Home par wapas jayein</Link></main></AppShell>
  );
}

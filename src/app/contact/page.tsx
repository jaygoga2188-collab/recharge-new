import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { Header } from "@/components/Header";

export default function ContactPage() {
  const email = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "support@example.com";
  return (
    <AppShell><Header compact /><main className="legal-page"><h1>Contact Us</h1><p>Recharge ya payment support ke liye humein email karein.</p><a href={`mailto:${email}`}>{email}</a><p>Support timing: Monday to Saturday, 10:00 AM to 6:00 PM IST.</p><Link href="/">Home par wapas jayein</Link></main></AppShell>
  );
}

import Link from "next/link";

export function LegalFooter() {
  return (
    <footer className="legal-footer">
      <Link href="/contact">Contact Us</Link>
      <Link href="/terms">Terms</Link>
      <Link href="/refunds">Refunds &amp; Cancellations</Link>
    </footer>
  );
}

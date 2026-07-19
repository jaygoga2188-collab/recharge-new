import { AppShell } from "@/components/AppShell";
import { Header } from "@/components/Header";
import { LegalFooter } from "@/components/LegalFooter";
import { MobileNumberForm } from "@/components/MobileNumberForm";
import { OfferBanner } from "@/components/OfferBanner";
import { SecureStrip } from "@/components/SecureStrip";

export default function HomePage() {
  return (
    <AppShell className="home-shell">
      <Header />
      <div className="home-content">
        <OfferBanner />
        <p className="offer-timer">Special Offer Ends In: ⏱ 12:37</p>
        <MobileNumberForm />
        <SecureStrip />
        <LegalFooter />
      </div>
    </AppShell>
  );
}

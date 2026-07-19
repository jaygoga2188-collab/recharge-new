import { Megaphone } from "lucide-react";

export function OfferBanner() {
  return (
    <section className="offer-banner" aria-label="Special recharge offer">
      <div>
        <strong>Mobile recharge Plans<br />Have Changed!</strong>
        <span>Get secure online offers on recharge.</span>
        <div className="brand-pills"><i>airtel</i><i>Jio</i><i>Vi</i><i>BSNL</i></div>
      </div>
      <div className="megaphone-wrap"><Megaphone aria-hidden="true" /></div>
      <small>15 : 00</small>
    </section>
  );
}

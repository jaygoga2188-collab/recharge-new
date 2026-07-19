import type { RechargePlan } from "@/lib/plans";

export function PlanDetails({ plan }: { plan: RechargePlan }) {
  return (
    <>
      <div className="plan-stats">
        <div><span>VALIDITY</span><strong>{plan.validity}</strong></div>
        <div><span>DATA</span><strong>{plan.data}</strong></div>
        <div><span>VOICE</span><strong>{plan.calls}</strong></div>
        <div><span>SMS</span><strong>{plan.sms}</strong></div>
      </div>
      <div className="subscription-box">
        <h3>Subscription</h3>
        {plan.benefitDetails.map((item) => (
          <div className="subscription-row" key={item.id}>
            <img src={item.logo} alt="" width="34" height="34" />
            <div><strong>{item.title}</strong><small>{item.description}</small></div>
          </div>
        ))}
        <div className="benefit-icons" aria-label="Included services">
          {plan.serviceLogos.map((logo) => <img src={logo} alt="Included service" width="27" height="27" key={logo} />)}
        </div>
      </div>
    </>
  );
}

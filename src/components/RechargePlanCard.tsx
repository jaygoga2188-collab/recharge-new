import type { RechargePlan } from "@/lib/plans";
import { PlanDetails } from "@/components/PlanDetails";

export function RechargePlanCard({ plan, onSelect }: { plan: RechargePlan; onSelect: (plan: RechargePlan) => void }) {
  const hasLiveOffer = plan.id === "vi-249-84" || plan.id === "vi-199-56";

  return (
    <article className={`plan-card${hasLiveOffer ? " plan-card--live" : ""}`}>
      {hasLiveOffer && (
        <div className="plan-card__live-offer">LIVE OFFER ENDING SOON</div>
      )}
      <div className="plan-card__labels">
        <span>{plan.badge}</span>{plan.secondaryBadge && <b>{plan.secondaryBadge}</b>}
      </div>
      <div className="price-row">
        <div><strong>₹ {plan.price}</strong><del>₹{plan.originalPrice}</del></div>
        <div><strong>{plan.headlineData || plan.data}</strong><small>TRUE 5G DATA</small></div>
      </div>
      <PlanDetails plan={plan} />
      <button className="recharge-now" onClick={() => onSelect(plan)}>Recharge Now</button>
    </article>
  );
}

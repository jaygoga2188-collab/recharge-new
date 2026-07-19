import type { OperatorId } from "@/lib/plans";
import { operatorLabels } from "@/lib/plans";

export function OperatorSelector({ value, onChange }: { value: OperatorId; onChange: (value: OperatorId) => void }) {
  return (
    <fieldset className="operator-fieldset">
      <legend>Select Network Provider</legend>
      <div className="operator-grid">
        {(Object.keys(operatorLabels) as OperatorId[]).map((operator) => (
          <button
            type="button"
            className={`operator-option ${value === operator ? "operator-option--selected" : ""}`}
            aria-pressed={value === operator}
            key={operator}
            onClick={() => onChange(operator)}
          >
            <span className="radio-dot" /> {operatorLabels[operator]}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

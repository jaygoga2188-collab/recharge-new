import { AlertTriangle, X } from "lucide-react";

export function ErrorBottomSheet({
  open,
  title,
  message,
  onClose,
  onRetry,
  onContinue,
}: {
  open: boolean;
  title: string;
  message: string;
  onClose: () => void;
  onRetry: () => void;
  onContinue?: () => void;
}) {
  if (!open) return null;
  return (
    <div className="sheet-layer" role="presentation">
      <button className="sheet-backdrop" onClick={onClose} aria-label="Close message" />
      <section className="bottom-sheet error-sheet" role="dialog" aria-modal="true" aria-labelledby="error-title">
        <button className="sheet-close" onClick={onClose} aria-label="Close"><X size={20} /></button>
        <div className="error-symbol"><AlertTriangle size={26} /></div>
        <h2 id="error-title">{title}</h2>
        <p>{message}</p>
        <button className="primary-button" onClick={onRetry}>Try again</button>
        {onContinue && <button className="text-button" onClick={onContinue}>Continue in browser</button>}
      </section>
    </div>
  );
}

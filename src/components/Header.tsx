import { CircleUserRound, Menu } from "lucide-react";

export function Header({ compact = false }: { compact?: boolean }) {
  return (
    <header className={`site-header ${compact ? "site-header--compact" : ""}`}>
      <button className="header-icon" aria-label="Open menu"><Menu size={22} /></button>
      <div className="wordmark">Recharge New</div>
      <button className="profile-button" aria-label="Profile"><CircleUserRound size={24} /></button>
    </header>
  );
}

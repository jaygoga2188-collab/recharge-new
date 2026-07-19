import type { ReactNode } from "react";

export function AppShell({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <main className={`app-shell ${className}`}>{children}</main>;
}

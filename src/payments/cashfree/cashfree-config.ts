import "server-only";

export type CashfreeMode = "TEST" | "PROD";

export function getCashfreeConfig() {
  const mode = (process.env.CASHFREE_MODE || "TEST").trim().toUpperCase() as CashfreeMode;
  const appId = process.env.CASHFREE_APP_ID?.trim() || "";
  const secretKey = process.env.CASHFREE_SECRET_KEY?.trim() || "";
  const apiVersion = process.env.CASHFREE_API_VERSION?.trim() || "2025-01-01";
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");

  if (mode !== "TEST" && mode !== "PROD") {
    throw new Error("CASHFREE_MODE must be TEST or PROD");
  }

  const missing = [!appId && "CASHFREE_APP_ID", !secretKey && "CASHFREE_SECRET_KEY"].filter(Boolean);
  if (missing.length) throw new Error(`Cashfree configuration missing: ${missing.join(", ")}`);

  return {
    mode,
    appId,
    secretKey,
    apiVersion,
    appUrl,
    baseUrl: mode === "PROD" ? "https://api.cashfree.com/pg" : "https://sandbox.cashfree.com/pg",
  };
}

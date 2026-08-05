import "server-only";

export function getCashfreeConfig() {
  const config = {
    environment: process.env.CASHFREE_ENV || "sandbox",
    appId: process.env.CASHFREE_APP_ID || "",
    secretKey: process.env.CASHFREE_SECRET_KEY || "",
    apiVersion: process.env.CASHFREE_API_VERSION || "2025-01-01",
    webhookUrl: process.env.CASHFREE_WEBHOOK_URL || "",
    returnUrl: process.env.CASHFREE_RETURN_URL || "",
    appUrl: (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, ""),
  };
  const missing = [
    !config.appId && "CASHFREE_APP_ID",
    !config.secretKey && "CASHFREE_SECRET_KEY",
    !config.webhookUrl && "CASHFREE_WEBHOOK_URL",
    !config.returnUrl && "CASHFREE_RETURN_URL",
  ].filter(Boolean);
  if (missing.length) throw new Error(`Cashfree configuration missing: ${missing.join(", ")}`);
  const baseUrl = config.environment.toLowerCase() === "production" ? "https://api.cashfree.com/pg" : "https://sandbox.cashfree.com/pg";
  return { ...config, baseUrl };
}

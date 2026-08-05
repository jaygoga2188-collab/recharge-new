import "server-only";

export function getPhonePeConfig() {
  const config = {
    environment: process.env.PHONEPE_ENV || "sandbox",
    clientId: process.env.PHONEPE_CLIENT_ID || "",
    clientSecret: process.env.PHONEPE_CLIENT_SECRET || "",
    clientVersion: Number(process.env.PHONEPE_CLIENT_VERSION || "1"),
    redirectUrl: process.env.PHONEPE_REDIRECT_URL || "",
  };
  const missing = [
    !config.clientId && "PHONEPE_CLIENT_ID",
    !config.clientSecret && "PHONEPE_CLIENT_SECRET",
    !config.redirectUrl && "PHONEPE_REDIRECT_URL",
  ].filter(Boolean);
  if (missing.length) throw new Error(`PhonePe Gateway configuration missing: ${missing.join(", ")}`);
  if (!Number.isInteger(config.clientVersion) || config.clientVersion < 1) throw new Error("PHONEPE_CLIENT_VERSION must be a positive integer");
  return config;
}


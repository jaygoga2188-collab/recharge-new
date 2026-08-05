import "server-only";

export type DirectUpiConfig = {
  upiId: string;
  payeeName: string;
  transactionNote: string;
  appUrl: string;
};

export function getDirectUpiConfig(): DirectUpiConfig {
  const upiId = process.env.DIRECT_UPI_ID?.trim() || "";
  const payeeName = process.env.DIRECT_UPI_PAYEE_NAME?.trim() || "eagle-recharge-N";
  const transactionNote = process.env.DIRECT_UPI_TRANSACTION_NOTE?.trim() || "Recharge Payment";
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");

  const missing = [!upiId && "DIRECT_UPI_ID"].filter(Boolean);
  if (missing.length) throw new Error(`Server payment configuration missing: ${missing.join(", ")}`);
  if (!/^[\w.-]+@[\w.-]+$/.test(upiId)) throw new Error("DIRECT_UPI_ID is not a valid UPI ID");

  return { upiId, payeeName, transactionNote, appUrl };
}


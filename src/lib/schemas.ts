import { z } from "zod";

export const mobileSchema = z.object({
  operator: z.enum(["jio", "airtel", "vi", "bsnl"]),
  mobile: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
});

export const cashfreeCreateOrderSchema = z.object({
  mobile: z.string().regex(/^[6-9]\d{9}$/),
  operator: z.enum(["jio", "airtel", "vi", "bsnl"]),
  planId: z.string().min(1),
});

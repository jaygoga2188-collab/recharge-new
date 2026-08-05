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

export const createOrderSchema = z.object({
  mobile: z.string().regex(/^[6-9]\d{9}$/),
  operator: z.enum(["jio", "airtel", "vi", "bsnl"]),
  planId: z.string().min(1),
  idempotencyKey: z.string().uuid(),
});

export const orderActionSchema = z.object({
  orderId: z.string().uuid(),
});

export const paymentReferenceSchema = z.object({
  orderId: z.string().uuid(),
  reference: z.string()
    .trim()
    .min(6, "Reference number bahut chhota hai")
    .max(40, "Reference number bahut lamba hai")
    .regex(/^[A-Za-z0-9-]+$/, "Sirf transaction/reference number enter karein"),
});

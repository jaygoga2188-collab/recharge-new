import { NextResponse } from "next/server";
import { createOrderSchema } from "@/lib/schemas";
import { getPaymentProvider } from "@/payments/provider-factory";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid recharge details", fields: parsed.error.flatten().fieldErrors }, { status: 400 });
    }
    const result = await getPaymentProvider().createOrder(parsed.data);
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "We couldn't create the order. Please try again.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}


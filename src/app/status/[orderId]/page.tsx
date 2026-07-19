import { redirect } from "next/navigation";

export default async function LegacyStatusPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  redirect(`/payment/${orderId}`);
}

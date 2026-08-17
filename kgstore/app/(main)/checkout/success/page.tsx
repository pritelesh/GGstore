import type { Metadata } from "next";
import { notFound } from "next/navigation";
import OrderConfirmation from "@/components/sections/OrderConfirmation";

export const metadata: Metadata = {
  title: "Order Confirmed",
  description: "Your order was placed successfully.",
};

export default function OrderSuccessPage({
  searchParams,
}: {
  searchParams: { orderId?: string };
}) {
  if (!searchParams.orderId) notFound();
  return <OrderConfirmation orderId={searchParams.orderId} />;
}
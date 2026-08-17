import type { Metadata } from "next";
import OrdersList from "@/components/sections/OrdersList";

export const metadata: Metadata = {
  title: "My Orders",
  description: "View your past orders and track their delivery status.",
};

export default function OrdersPage() {
  return <OrdersList />;
}
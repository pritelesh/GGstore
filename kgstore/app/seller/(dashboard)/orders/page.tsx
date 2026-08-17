import type { Metadata } from "next";
import OrdersView from "@/components/seller/OrdersView";

export const metadata: Metadata = {
  title: "Orders | Seller | KG Store",
  description: "Process and fulfill your store's orders.",
};

export default function SellerOrdersPage() {
  return <OrdersView />;
}
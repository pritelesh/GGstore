import type { Metadata } from "next";
import DashboardView from "@/components/seller/DashboardView";

export const metadata: Metadata = {
  title: "Dashboard | Seller | KG Store",
  description: "Seller overview with key store metrics.",
};

export default function SellerDashboardPage() {
  return <DashboardView />;
}
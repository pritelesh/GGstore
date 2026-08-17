import type { Metadata } from "next";
import SellerSettings from "@/components/seller/SellerSettings";

export const metadata: Metadata = {
  title: "Store Settings | Seller | KG Store",
  description: "Manage your storefront details.",
};

export default function SellerSettingsPage() {
  return <SellerSettings />;
}
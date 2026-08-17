import type { Metadata } from "next";
import ProductsView from "@/components/seller/ProductsView";

export const metadata: Metadata = {
  title: "Products | Seller | KG Store",
  description: "Manage your product catalog.",
};

export default function SellerProductsPage() {
  return <ProductsView />;
}
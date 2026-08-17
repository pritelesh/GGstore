import type { Metadata } from "next";
import ProductForm from "@/components/seller/ProductForm";

export const metadata: Metadata = {
  title: "Add Product | Seller | KG Store",
  description: "List a new product for review.",
};

export default function SellerNewProductPage() {
  return <ProductForm />;
}
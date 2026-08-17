import type { Metadata } from "next";
import ProductApprovals from "@/components/admin/ProductApprovals";

export const metadata: Metadata = {
  title: "Products | Admin | KG Store",
  description: "Review and approve vendor product submissions.",
};

export default function AdminProductsPage() {
  return <ProductApprovals />;
}
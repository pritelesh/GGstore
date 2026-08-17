import type { Metadata } from "next";
import VendorsView from "@/components/admin/VendorsView";

export const metadata: Metadata = {
  title: "Vendors | Admin | KG Store",
  description: "Review vendor applications and manage vendor accounts.",
};

export default function AdminVendorsPage() {
  return <VendorsView />;
}
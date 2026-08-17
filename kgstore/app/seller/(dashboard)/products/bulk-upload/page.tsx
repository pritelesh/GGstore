import type { Metadata } from "next";
import BulkUploadView from "@/components/seller/BulkUploadView";

export const metadata: Metadata = {
  title: "Bulk Upload | Seller | KG Store",
  description: "Add many products at once with a spreadsheet-style editor.",
};

export default function SellerBulkUploadPage() {
  return <BulkUploadView />;
}
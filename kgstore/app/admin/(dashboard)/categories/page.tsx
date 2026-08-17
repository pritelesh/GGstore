import type { Metadata } from "next";
import CategoriesView from "@/components/admin/CategoriesView";

export const metadata: Metadata = {
  title: "Categories | Admin | KG Store",
  description: "Manage the marketplace category and subcategory structure.",
};

export default function AdminCategoriesPage() {
  return <CategoriesView />;
}
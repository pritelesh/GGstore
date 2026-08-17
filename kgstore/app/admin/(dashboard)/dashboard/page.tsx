import type { Metadata } from "next";
import AdminDashboardView from "@/components/admin/AdminDashboardView";

export const metadata: Metadata = {
  title: "Dashboard | Admin | KG Store",
  description: "Platform-wide store metrics and pending approvals.",
};

export default function AdminDashboardPage() {
  return <AdminDashboardView />;
}
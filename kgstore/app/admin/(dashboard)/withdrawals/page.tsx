import type { Metadata } from "next";
import AdminWithdrawalsView from "@/components/admin/AdminWithdrawalsView";

export const metadata: Metadata = {
  title: "Withdrawals | Admin | KG Store",
  description: "Approve and pay out vendor withdrawal requests.",
};

export default function AdminWithdrawalsPage() {
  return <AdminWithdrawalsView />;
}
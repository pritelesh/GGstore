import type { Metadata } from "next";
import WithdrawalView from "@/components/seller/WithdrawalView";

export const metadata: Metadata = {
  title: "Withdrawal | Seller | KG Store",
  description: "Manage your available balance and withdrawal requests.",
};

export default function SellerWithdrawalPage() {
  return <WithdrawalView />;
}
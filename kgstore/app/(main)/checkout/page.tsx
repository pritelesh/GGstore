import type { Metadata } from "next";
import CheckoutView from "@/components/sections/CheckoutView";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Enter your delivery details and choose a payment method.",
};

export default function CheckoutPage() {
  return <CheckoutView />;
}
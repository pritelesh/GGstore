import type { Metadata } from "next";
import CartView from "@/components/sections/CartView";

export const metadata: Metadata = {
  title: "Cart",
  description: "Review your cart, adjust quantities and proceed to checkout.",
};

export default function CartPage() {
  return <CartView />;
}
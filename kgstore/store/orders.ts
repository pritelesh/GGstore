"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  type CheckoutOrder,
  type OrderStatus,
  buildOrderId,
} from "@/lib/orders";

interface OrdersState {
  orders: CheckoutOrder[];
  addOrder: (order: CheckoutOrder) => void;
  addSampleOrder: () => void;
}

function buildSampleOrder(): CheckoutOrder {
  const now = new Date();
  return {
    id: buildOrderId(),
    items: [
      {
        productId: "electronics-c1",
        name: "55-inch 4K Smart TV",
        image: "/products/electronics-c1.jpg",
        price: 54999,
        quantity: 1,
      },
      {
        productId: "sports-c3",
        name: "Titanium Fitness Smart Watch",
        image: "/products/sports-c3.jpg",
        price: 2490,
        quantity: 2,
      },
    ],
    subtotal: 59979,
    deliveryFee: 0,
    total: 59979,
    address: {
      name: "Ayesha Rahman",
      phone: "01700000000",
      address: "House 44, Road 11, Banani",
      city: "Dhaka",
      area: "Banani",
    },
    paymentMethod: "cod",
    status: "Shipped" as OrderStatus,
    courier: { name: "Steadfast", trackingId: "KG12345678" },
    placedAt: now.toISOString(),
  };
}

export const useOrdersStore = create<OrdersState>()(
  persist(
    (set) => ({
      orders: [],
      addOrder: (order) =>
        set((state) => ({ orders: [order, ...state.orders] })),
      addSampleOrder: () =>
        set((state) => ({ orders: [buildSampleOrder(), ...state.orders] })),
    }),
    { name: "kg-orders" }
  )
);

export default useOrdersStore;
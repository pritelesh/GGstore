"use client";

import { create } from "zustand";
import {
  type PaymentStatus,
  type SellerOrder,
  type SellerOrderStatus,
  type SellerProduct,
  type SellerProductStatus,
  type SellerVariant,
  type Withdrawal,
} from "@/lib/seller";
import type { OrderDto, ProductDto, WithdrawalDto } from "@/lib/types";
import type { OrderStatus } from "@/lib/orders";
import { CATALOG_CATEGORIES } from "@/lib/catalog";

export interface SellerStats {
  sold: number;
  sales: number;
  balance: number;
}

interface SellerState {
  vendorName: string;
  products: SellerProduct[];
  orders: SellerOrder[];
  withdrawals: Withdrawal[];
  stats: SellerStats;
  hydrate: () => Promise<void>;
  addProduct: (product: Omit<SellerProduct, "status">) => Promise<boolean>;
  removeProduct: (id: string) => Promise<boolean>;
  advanceOrder: (
    id: string,
    courier?: { name: string; trackingId: string }
  ) => Promise<boolean>;
  addWithdrawal: (
    amount: number,
    method: string,
    account?: string
  ) => Promise<boolean>;
}

const CATEGORY_BY_NAME = new Map(
  CATALOG_CATEGORIES.map((c) => [c.name.toLowerCase(), c.slug])
);
const CATEGORY_BY_SLUG = new Map(
  CATALOG_CATEGORIES.map((c) => [c.slug, c.name])
);

const FLOW_TO_SELLER: Record<OrderStatus, SellerOrderStatus> = {
  "Order Placed": "New",
  "Payment Confirmed": "Processing",
  "Seller Processing": "Ready to Ship",
  Shipped: "Shipped",
  "Out for Delivery": "Shipped",
  Delivered: "Delivered",
};

function toSellerProductStatus(status: ProductDto["status"]): SellerProductStatus {
  return status === "live" ? "Live" : status === "rejected" ? "Rejected" : "Pending Review";
}

function toSellerProduct(p: ProductDto): SellerProduct {
  return {
    id: p.id,
    name: p.name,
    description: p.description,
    category: CATEGORY_BY_SLUG.get(p.categorySlug) ?? p.categorySlug,
    subcategory: p.subcategory || undefined,
    sku: p.sku,
    brand: p.brand || undefined,
    price: p.price,
    discountPrice: p.compareAtPrice,
    stock: p.stock,
    image: p.image,
    status: toSellerProductStatus(p.status),
    colors: p.colors?.length ? p.colors : undefined,
    sizes: p.sizes?.length ? p.sizes : undefined,
    weight: p.weight,
    warranty: p.warranty,
    variants: p.variants as SellerVariant[] | undefined,
  };
}

function paymentMethodLabel(method: OrderDto["payment"]["method"]): string {
  return method === "bkash" ? "bKash" : method === "nagad" ? "Nagad" : "COD";
}

function toPaymentStatus(status: OrderDto["payment"]["status"]): PaymentStatus {
  if (status === "Paid") return "Paid";
  if (status === "Failed") return "Failed";
  return "Pending";
}

function toSellerOrder(o: OrderDto): SellerOrder {
  return {
    id: o.id,
    orderNumber: o.orderNumber,
    customer: {
      name: o.customer.name,
      phone: o.customer.phone,
      address: o.customer.address,
      city: o.customer.city,
    },
    payment: toPaymentStatus(o.payment.status),
    paymentMethod: paymentMethodLabel(o.payment.method),
    items: o.items.map((it) => ({
      name: it.name,
      image: it.image,
      qty: it.quantity,
      price: it.price,
      variant: [it.size, it.color].filter(Boolean).join(" · ") || undefined,
    })),
    status: FLOW_TO_SELLER[o.status] ?? "New",
    courier: o.courier,
    placedAt: o.placedAt,
  };
}

function toSellerWithdrawal(w: WithdrawalDto): Withdrawal {
  return {
    id: w.id,
    amount: w.amount,
    method: w.method,
    account: w.account,
    status: w.status,
    requestedAt: w.createdAt,
  };
}

async function getJSON(url: string) {
  const res = await fetch(url);
  const data = await res.json().catch(() => null);
  return { ok: res.ok, data };
}

export const useSellerStore = create<SellerState>((set) => ({
  vendorName: "",
  products: [],
  orders: [],
  withdrawals: [],
  stats: { sold: 0, sales: 0, balance: 0 },
  hydrate: async () => {
    const [statsRes, prodsRes, wdsRes, ordersRes] = await Promise.all([
      getJSON("/api/vendor/stats"),
      getJSON("/api/vendor/products"),
      getJSON("/api/vendor/withdrawal"),
      getJSON("/api/orders"),
    ]);

    const statsData = statsRes.data?.stats;
    set({
      vendorName: statsRes.data?.vendor?.storeName ?? "",
      stats: statsData
        ? {
            sold: statsData.sold ?? 0,
            sales: statsData.sales ?? 0,
            balance: statsData.balance ?? 0,
          }
        : { sold: 0, sales: 0, balance: 0 },
      products: Array.isArray(prodsRes.data?.products)
        ? prodsRes.data.products.map(toSellerProduct)
        : [],
      withdrawals: Array.isArray(wdsRes.data?.withdrawals)
        ? wdsRes.data.withdrawals.map(toSellerWithdrawal)
        : [],
      orders: Array.isArray(ordersRes.data?.orders)
        ? ordersRes.data.orders.map(toSellerOrder)
        : [],
    });
  },
  addProduct: async (product) => {
    const categorySlug = CATEGORY_BY_NAME.get(
      (product.category ?? "").toLowerCase()
    );
    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: product.name,
        description: product.description ?? "",
        categorySlug: categorySlug ?? product.category,
        subcategory: product.subcategory ?? "",
        price: product.price,
        compareAtPrice: product.discountPrice,
        stock: product.stock,
        images: product.image ? [product.image] : [],
        sku: product.sku,
        brand: product.brand,
        weight: product.weight,
        warranty: product.warranty,
        colors: product.colors,
        sizes: product.sizes,
        variants: product.variants,
      }),
    });
    if (!res.ok) return false;
    await useSellerStore.getState().hydrate();
    return true;
  },
  removeProduct: async (id) => {
    const res = await fetch(`/api/vendor/products/${id}`, {
      method: "DELETE",
    });
    if (!res.ok) return false;
    set((state) => ({
      products: state.products.filter((p) => p.id !== id),
    }));
    return true;
  },
  advanceOrder: async (id, courier) => {
    const res = await fetch(`/api/orders/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...(courier?.name ? { courierName: courier.name } : {}),
        ...(courier?.trackingId ? { trackingId: courier.trackingId } : {}),
      }),
    });
    const { ok, data } = await res.json().then((d) => ({ ok: res.ok, data: d }));
    if (!ok) return false;
    set((state) => ({
      orders: state.orders.map((o) =>
        o.id === id && data?.order ? toSellerOrder(data.order) : o
      ),
    }));
    return true;
  },
  addWithdrawal: async (amount, method, account) => {
    const res = await fetch("/api/vendor/withdrawal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount, method, account }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) return false;
    if (data?.withdrawal) {
      set((state) => ({
        withdrawals: [
          toSellerWithdrawal(data.withdrawal),
          ...state.withdrawals,
        ],
        stats: {
          ...state.stats,
          balance: Math.max(0, state.stats.balance - amount),
        },
      }));
    } else {
      await useSellerStore.getState().hydrate();
    }
    return true;
  },
}));

export default useSellerStore;
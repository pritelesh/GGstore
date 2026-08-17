"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  AdminProduct,
  AdminProductVariant,
  AdminVendor,
  AdminWithdrawal,
  ApprovalStatus,
  VendorStatus,
} from "@/lib/admin";
import type { ProductDto, VendorDto, WithdrawalDto } from "@/lib/types";
import { CATALOG_CATEGORIES, type CatalogCategory } from "@/lib/catalog";

const VENDOR_IMAGE = "/categories/fashion.jpg";

interface AdminState {
  vendors: AdminVendor[];
  products: AdminProduct[];
  withdrawals: AdminWithdrawal[];
  revenue: number;
  ordersCount: number;
  setVendorStatus: (id: string, status: VendorStatus) => Promise<boolean>;
  setProductStatus: (
    id: string,
    status: ApprovalStatus,
    rejectionReason?: string
  ) => Promise<boolean>;
  markWithdrawalPaid: (id: string) => Promise<boolean>;
}

const CATEGORY_BY_SLUG = new Map(
  CATALOG_CATEGORIES.map((c) => [c.slug, c.name])
);

function toAdminStatus(status: VendorDto["status"]): VendorStatus {
  return status === "Pending" ? "Pending Verification" : (status as VendorStatus);
}

function toAdminVendor(v: VendorDto): AdminVendor {
  return {
    id: v.id,
    storeName: v.storeName,
    ownerName: v.ownerName,
    email: v.email,
    phone: v.phone,
    shopAddress: v.shopAddress,
    category: v.category,
    description: v.description,
    nid: {
      name: v.ownerName,
      number: v.nid?.number ?? "",
      frontImage: v.nid?.frontImage ?? VENDOR_IMAGE,
      backImage: v.nid?.backImage ?? VENDOR_IMAGE,
    },
    business: {
      tradeLicense: v.business?.tradeLicense ?? "",
      tin: v.business?.tin,
      bankName: v.business?.bankName ?? "",
      bankAccount: v.business?.bankAccount ?? "",
    },
    joinedAt: v.joinedAt,
    status: toAdminStatus(v.status),
  };
}

function toAdminApproval(status: ProductDto["status"]): ApprovalStatus {
  return status === "live" ? "Live" : status === "rejected" ? "Rejected" : "Pending Review";
}

function toAdminProduct(p: ProductDto): AdminProduct {
  return {
    id: p.id,
    name: p.name,
    description: p.description,
    category: CATEGORY_BY_SLUG.get(p.categorySlug) ?? p.categorySlug,
    subcategory: p.subcategory,
    brand: p.brand ?? "",
    sku: p.sku,
    price: p.price,
    discountPrice: p.compareAtPrice,
    stock: p.stock,
    images: p.images?.length ? p.images : p.image ? [p.image] : [],
    colors: p.colors,
    sizes: p.sizes,
    weight: p.weight,
    warranty: p.warranty,
    variants: p.variants as AdminProductVariant[] | undefined,
    vendor: p.vendorName,
    submittedAt: p.createdAt,
    status: toAdminApproval(p.status),
    rejectionReason: p.rejectionReason,
  };
}

function toAdminWithdrawal(w: WithdrawalDto): AdminWithdrawal {
  return {
    id: w.id,
    vendor: w.vendorName,
    amount: w.amount,
    method: w.method,
    account: w.account,
    requestedAt: w.createdAt,
    status: w.status,
  };
}

async function getJSON(url: string) {
  const res = await fetch(url);
  const data = await res.json().catch(() => null);
  return { ok: res.ok, data };
}

export const useAdminStore = create<AdminState>((set) => ({
  vendors: [],
  products: [],
  withdrawals: [],
  revenue: 0,
  ordersCount: 0,
  setVendorStatus: async (id, status) => {
    const url =
      status === "Verified"
        ? `/api/admin/vendors/${id}/verify`
        : `/api/admin/vendors/${id}/reject`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: status === "Verified" ? undefined : JSON.stringify({ status }),
    });
    const { ok, data } = await res.json().then((d) => ({ ok: res.ok, data: d }));
    if (!ok) return false;
    set((state) => ({
      vendors: state.vendors.map((v) =>
        v.id === id ? { ...toAdminVendor(data.vendor), id: v.id } : v
      ),
    }));
    return true;
  },
  setProductStatus: async (id, status, rejectionReason) => {
    const res =
      status === "Live"
        ? await fetch(`/api/admin/products/${id}/approve`, { method: "POST" })
        : await fetch(`/api/admin/products/${id}/reject`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ reason: rejectionReason }),
          });
    const { ok, data } = await res.json().then((d) => ({ ok: res.ok, data: d }));
    if (!ok) return false;
    set((state) => ({
      products: state.products.map((p) =>
        p.id === id ? { ...toAdminProduct(data.product), id: p.id } : p
      ),
    }));
    return true;
  },
  markWithdrawalPaid: async (id) => {
    const res = await fetch(`/api/admin/withdrawals/${id}/pay`, {
      method: "POST",
    });
    const { ok } = await res.json().then((d) => ({ ok: res.ok, data: d }));
    if (!ok) return false;
    set((state) => ({
      withdrawals: state.withdrawals.map((w) =>
        w.id === id ? { ...w, status: "Completed" as const } : w
      ),
    }));
    return true;
  },
}));

export async function hydrateAdminStore() {
  const [vendorsRes, productsRes, withdrawalsRes, ordersRes] = await Promise.all([
    getJSON("/api/admin/vendors"),
    getJSON("/api/admin/products"),
    getJSON("/api/admin/withdrawals"),
    getJSON("/api/orders"),
  ]);

  const products = Array.isArray(productsRes.data?.products)
    ? productsRes.data.products.map(toAdminProduct)
    : [];
  const orders = (Array.isArray(ordersRes.data?.orders)
    ? ordersRes.data.orders
    : []) as Array<{ total?: number }>;

  useAdminStore.setState({
    vendors: Array.isArray(vendorsRes.data?.vendors)
      ? vendorsRes.data.vendors.map(toAdminVendor)
      : [],
    products,
    withdrawals: Array.isArray(withdrawalsRes.data?.withdrawals)
      ? withdrawalsRes.data.withdrawals.map(toAdminWithdrawal)
      : [],
    revenue: orders.reduce((sum, o) => sum + (o.total ?? 0), 0),
    ordersCount: orders.length,
  });
}

export const useCatalogStore = create<{
  categories: CatalogCategory[];
  addSubcategory: (categoryName: string, name: string) => void;
  removeSubcategory: (categoryName: string, name: string) => void;
  renameSubcategory: (
    categoryName: string,
    oldName: string,
    newName: string
  ) => void;
}>()(
  persist(
    (set) => ({
      categories: CATALOG_CATEGORIES.map((c) => ({
        slug: c.slug,
        name: c.name,
        subcategories: [...c.subcategories],
      })),
      addSubcategory: (categoryName, name) =>
        set((state) => ({
          categories: state.categories.map((c) =>
            c.name === categoryName && !c.subcategories.includes(name)
              ? { ...c, subcategories: [...c.subcategories, name] }
              : c
          ),
        })),
      removeSubcategory: (categoryName, name) =>
        set((state) => ({
          categories: state.categories.map((c) =>
            c.name === categoryName
              ? { ...c, subcategories: c.subcategories.filter((s) => s !== name) }
              : c
          ),
        })),
      renameSubcategory: (categoryName, oldName, newName) =>
        set((state) => ({
          categories: state.categories.map((c) =>
            c.name === categoryName && !c.subcategories.includes(newName)
              ? {
                  ...c,
                  subcategories: c.subcategories.map((s) =>
                    s === oldName ? newName : s
                  ),
                }
              : c
          ),
        })),
    }),
    { name: "kg-catalog" }
  )
);

export const CATALOG_CATEGORY_NAMES = CATALOG_CATEGORIES.map((c) => c.name);
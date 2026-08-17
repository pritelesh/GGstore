import type { OrderStatus } from "./orders";

export interface CatalogProduct {
  id: string;
  name: string;
  price: number;
  compareAtPrice?: number;
  image: string;
  subcategory: string;
  categorySlug?: string;
  rating: number;
  sold: number;
  createdAt: string;
}

export type Role = "customer" | "vendor" | "admin";

export interface UserDto {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: Role;
  vendorId?: string;
  createdAt: string;
}

export type VendorStatus =
  | "Pending"
  | "Verified"
  | "Suspended"
  | "Rejected";

export interface VendorDto {
  id: string;
  userId?: string;
  storeName: string;
  ownerName: string;
  email: string;
  phone: string;
  shopAddress: string;
  category: string;
  description: string;
  nid: { number: string; frontImage?: string; backImage?: string };
  business: {
    tradeLicense: string;
    tin?: string;
    bankName: string;
    bankAccount: string;
  };
  status: VendorStatus;
  balance: number;
  joinedAt: string;
}

export type ProductStatus = "pending" | "live" | "rejected";

export interface ProductVariantDto {
  color: string;
  size: string;
  stock: number;
}

export type ProductDto = CatalogProduct & {
  description: string;
  images: string[];
  video?: string;
  brand?: string;
  sku: string;
  stock: number;
  colors: string[];
  sizes: string[];
  weight?: string;
  warranty?: string;
  variants?: ProductVariantDto[];
  status: ProductStatus;
  vendorId: string;
  vendorName: string;
  categorySlug: string;
  rejectionReason?: string;
};

export interface CategoryDto {
  slug: string;
  name: string;
  subcategories: string[];
}

export interface OrderItemDto {
  productId: string;
  name: string;
  image?: string;
  price: number;
  quantity: number;
  size?: string;
  color?: string;
}

export interface OrderDto {
  id: string;
  orderNumber: string;
  customer: {
    name: string;
    phone: string;
    address: string;
    city: string;
    area: string;
  };
  items: OrderItemDto[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  payment: {
    method: "bkash" | "nagad" | "cod";
    status: "Pending" | "Pending (COD)" | "Paid" | "Failed";
  };
  status: OrderStatus;
  courier?: { name: string; trackingId: string; trackingUrl?: string };
  userId?: string;
  vendorId?: string;
  vendorName?: string;
  placedAt: string;
}

export interface WithdrawalDto {
  id: string;
  vendorId: string;
  vendorName: string;
  amount: number;
  method: string;
  account?: string;
  status: "Pending" | "Completed";
  createdAt: string;
}

export interface SessionDto extends UserDto {
  exp: number;
}
export type SellerProductStatus = "Live" | "Pending Review" | "Rejected";

export type SellerOrderStatus =
  | "New"
  | "Processing"
  | "Ready to Ship"
  | "Shipped"
  | "Delivered"
  | "Cancelled"
  | "Returned";

export type PaymentStatus = "Paid" | "Pending" | "Failed";

export type WithdrawalStatus = "Pending" | "Completed";

export interface SellerVariant {
  color: string;
  size: string;
  stock: number;
}

export interface SellerProduct {
  id: string;
  name: string;
  description?: string;
  category: string;
  subcategory?: string;
  sku: string;
  brand?: string;
  price: number;
  discountPrice?: number;
  stock: number;
  image?: string;
  status: SellerProductStatus;
  colors?: string[];
  sizes?: string[];
  weight?: string;
  warranty?: string;
  variants?: SellerVariant[];
}

export interface SellerOrderItem {
  name: string;
  image?: string;
  qty: number;
  price: number;
  variant?: string;
}

export interface SellerOrder {
  id: string;
  orderNumber: string;
  customer: { name: string; phone: string; address: string; city: string };
  payment: PaymentStatus;
  paymentMethod: string;
  items: SellerOrderItem[];
  status: SellerOrderStatus;
  courier?: { name: string; trackingId: string; trackingUrl?: string };
  placedAt: string;
}

export interface Withdrawal {
  id: string;
  amount: number;
  method: string;
  account?: string;
  status: WithdrawalStatus;
  requestedAt: string;
}

export const SELLER_ORDER_PIPELINE: Partial<
  Record<SellerOrderStatus, SellerOrderStatus>
> = {
  New: "Processing",
  Processing: "Ready to Ship",
  "Ready to Ship": "Shipped",
  Shipped: "Delivered",
};

export function nextOrderStatus(
  status: SellerOrderStatus
): SellerOrderStatus | undefined {
  return SELLER_ORDER_PIPELINE[status];
}

export const SELLER_PRODUCT_STYLES: Record<SellerProductStatus, string> = {
  Live: "border-success/40 bg-success/10 text-success",
  "Pending Review": "border-amber-500/40 bg-amber-500/10 text-amber-400",
  Rejected: "border-danger/40 bg-danger/10 text-danger",
};

export const SELLER_PAYMENT_STYLES: Record<PaymentStatus, string> = {
  Paid: "border-success/40 bg-success/10 text-success",
  Pending: "border-amber-500/40 bg-amber-500/10 text-amber-400",
  Failed: "border-danger/40 bg-danger/10 text-danger",
};
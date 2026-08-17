export type OrderStatus =
  | "Order Placed"
  | "Payment Confirmed"
  | "Seller Processing"
  | "Shipped"
  | "Out for Delivery"
  | "Delivered";

export const ORDER_STATUS_FLOW: OrderStatus[] = [
  "Order Placed",
  "Payment Confirmed",
  "Seller Processing",
  "Shipped",
  "Out for Delivery",
  "Delivered",
];

export type PaymentMethod = "bkash" | "nagad" | "cod";

export const PAYMENT_METHODS: Record<
  PaymentMethod,
  { label: string; description: string; chip: string; chipClass: string }
> = {
  bkash: {
    label: "bKash",
    description: "Pay instantly with your bKash wallet.",
    chip: "bKash",
    chipClass: "bg-[#e2136e] text-white",
  },
  nagad: {
    label: "Nagad",
    description: "Pay securely via your Nagad wallet.",
    chip: "Nagad",
    chipClass: "bg-[#f7941e] text-white",
  },
  cod: {
    label: "Cash on Delivery",
    description: "Pay in cash when your order arrives.",
    chip: "COD",
    chipClass: "bg-navy-700 text-gray-200",
  },
};

export const FREE_DELIVERY_THRESHOLD = 3000;
export const INSIDE_DHAKA_FEE = 60;
export const OUTSIDE_DHAKA_FEE = 120;

export const CITIES = [
  "Dhaka",
  "Chattogram",
  "Khulna",
  "Rajshahi",
  "Sylhet",
  "Barisal",
  "Rangpur",
  "Mymensingh",
];

export const AREAS = [
  "Dhanmondi",
  "Gulshan",
  "Banani",
  "Mirpur",
  "Uttara",
  "Bashundhara R/A",
  "Motijheel",
  "Mohammadpur",
  "Khilgaon",
  "Tejgaon",
  "Badda",
  "Wari",
  "Other",
];

export type CourierProvider = "Steadfast" | "Pathao" | "RedX";

export const COURIER_PROVIDERS: CourierProvider[] = [
  "Steadfast",
  "Pathao",
  "RedX",
];

export const STEADFAST_TRACK_URL =
  "https://steadfast.com.bd/tracking";

export interface OrderItemSnapshot {
  productId: string;
  name: string;
  image?: string;
  price: number;
  quantity: number;
  size?: string;
  color?: string;
}

export interface AddressInput {
  name: string;
  phone: string;
  address: string;
  city: string;
  area: string;
}

export interface CourierInfo {
  name: string;
  trackingId: string;
  trackingUrl?: string;
}

/** Returns the customer-facing tracking URL for a courier shipment. */
export function courierTrackUrl(courier?: CourierInfo): string | undefined {
  if (!courier?.trackingId) return undefined;
  if (courier.trackingUrl) return courier.trackingUrl;
  const id = encodeURIComponent(courier.trackingId);
  switch (courier.name?.toLowerCase()) {
    case "steadfast":
      return `${STEADFAST_TRACK_URL}/?tracking_number=${id}`;
    case "pathao":
      return `https://pathao.com/order-tracking?tracking_id=${id}`;
    case "redx":
      return `https://redx.com.bd/tracking?tracking_id=${id}`;
    default:
      return undefined;
  }
}

/** Human label for an order's payment status, e.g. "Pending (COD)". */
export function paymentStatusLabel(payment: {
  method: PaymentMethod;
  status: string;
}): string {
  if (payment.status === "Paid") return "Paid";
  if (payment.status === "Failed") return "Failed";
  if (payment.method === "cod") return "Pending (COD)";
  return "Pending";
}

export interface CheckoutOrder {
  id: string;
  items: OrderItemSnapshot[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  address: AddressInput;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  courier?: CourierInfo;
  placedAt: string;
}

export function buildOrderId(): string {
  return `KG-${Math.floor(10000 + Math.random() * 90000)}`;
}

export function deliveryFeeFor(subtotal: number, city?: string): number {
  if (subtotal <= 0) return 0;
  if (subtotal >= FREE_DELIVERY_THRESHOLD) return 0;
  return city && city.toLowerCase() !== "dhaka"
    ? OUTSIDE_DHAKA_FEE
    : INSIDE_DHAKA_FEE;
}

export function statusIndex(status: OrderStatus): number {
  const index = ORDER_STATUS_FLOW.indexOf(status);
  return index === -1 ? 0 : index;
}

export function formatBDT(amount: number): string {
  return `৳${amount.toLocaleString("en-IN")}`;
}
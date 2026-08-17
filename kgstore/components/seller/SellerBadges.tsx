import {
  SELLER_PAYMENT_STYLES,
  SELLER_PRODUCT_STYLES,
  type PaymentStatus,
  type SellerOrderStatus,
  type SellerProductStatus,
  type WithdrawalStatus,
} from "@/lib/seller";

const BADGE_BASE =
  "inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold";

const ORDER_STATUS_STYLES: Record<SellerOrderStatus, string> = {
  New: "border-sky-500/40 bg-sky-500/10 text-sky-400",
  Processing: "border-violet-500/40 bg-violet-500/10 text-violet-400",
  "Ready to Ship": "border-fuchsia-500/40 bg-fuchsia-500/10 text-fuchsia-400",
  Shipped: "border-teal-500/40 bg-teal-500/10 text-teal-400",
  Delivered: "border-success/40 bg-success/10 text-success",
  Cancelled: "border-danger/40 bg-danger/10 text-danger",
  Returned: "border-orange-500/40 bg-orange-500/10 text-orange-400",
};

const WITHDRAWAL_STYLES: Record<WithdrawalStatus, string> = {
  Pending: "border-amber-500/40 bg-amber-500/10 text-amber-400",
  Completed: "border-success/40 bg-success/10 text-success",
};

export function ProductStatusBadge({ status }: { status: SellerProductStatus }) {
  return (
    <span className={`${BADGE_BASE} ${SELLER_PRODUCT_STYLES[status]}`}>
      {status === "Live"
        ? "Live"
        : status === "Pending Review"
          ? "Pending Review"
          : "Rejected"}
    </span>
  );
}

export function OrderStatusBadge({ status }: { status: SellerOrderStatus }) {
  return (
    <span className={`${BADGE_BASE} ${ORDER_STATUS_STYLES[status]}`}>
      {status}
    </span>
  );
}

export function PaymentBadge({ status }: { status: PaymentStatus }) {
  return (
    <span className={`${BADGE_BASE} ${SELLER_PAYMENT_STYLES[status]}`}>
      {status}
    </span>
  );
}

export function WithdrawalBadge({ status }: { status: WithdrawalStatus }) {
  return (
    <span className={`${BADGE_BASE} ${WITHDRAWAL_STYLES[status]}`}>
      {status}
    </span>
  );
}
export type VendorStatus =
  | "Pending Verification"
  | "Verified"
  | "Suspended"
  | "Rejected";

export type ApprovalStatus = "Pending Review" | "Live" | "Rejected";

export interface AdminVendor {
  id: string;
  storeName: string;
  ownerName: string;
  email: string;
  phone: string;
  shopAddress: string;
  category: string;
  description: string;
  nid: {
    name: string;
    number: string;
    frontImage: string;
    backImage: string;
  };
  business: {
    tradeLicense: string;
    tin?: string;
    bankName: string;
    bankAccount: string;
  };
  joinedAt: string;
  status: VendorStatus;
}

export interface AdminProductVariant {
  color: string;
  size: string;
  stock: number;
}

export interface AdminProduct {
  id: string;
  name: string;
  description: string;
  category: string;
  subcategory: string;
  brand: string;
  sku: string;
  price: number;
  discountPrice?: number;
  stock: number;
  images: string[];
  video?: string;
  colors?: string[];
  sizes?: string[];
  weight?: string;
  warranty?: string;
  variants?: AdminProductVariant[];
  vendor: string;
  submittedAt: string;
  status: ApprovalStatus;
  rejectionReason?: string;
}

export interface AdminWithdrawal {
  id: string;
  vendor: string;
  amount: number;
  method: string;
  account?: string;
  requestedAt: string;
  status: "Pending" | "Completed";
}

export const VENDOR_STATUS_STYLES: Record<VendorStatus, string> = {
  "Pending Verification": "border-amber-500/40 bg-amber-500/10 text-amber-400",
  Verified: "border-success/40 bg-success/10 text-success",
  Suspended: "border-danger/40 bg-danger/10 text-danger",
  Rejected: "border-orange-500/40 bg-orange-500/10 text-orange-400",
};
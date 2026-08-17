import type {
  ApprovalStatus,
  VendorStatus,
} from "@/lib/admin";
import { VENDOR_STATUS_STYLES } from "@/lib/admin";

const BADGE_BASE =
  "inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold";

const APPROVAL_STYLES: Record<ApprovalStatus, string> = {
  "Pending Review": "border-amber-500/40 bg-amber-500/10 text-amber-400",
  Live: "border-success/40 bg-success/10 text-success",
  Rejected: "border-danger/40 bg-danger/10 text-danger",
};

export function VendorStatusBadge({ status }: { status: VendorStatus }) {
  return (
    <span className={`${BADGE_BASE} ${VENDOR_STATUS_STYLES[status]}`}>
      {status}
    </span>
  );
}

export function ApprovalBadge({ status }: { status: ApprovalStatus }) {
  return (
    <span className={`${BADGE_BASE} ${APPROVAL_STYLES[status]}`}>
      {status}
    </span>
  );
}

export function AdminWithdrawalBadge({
  status,
}: {
  status: "Pending" | "Completed";
}) {
  return (
    <span
      className={`${BADGE_BASE} ${
        status === "Pending"
          ? "border-amber-500/40 bg-amber-500/10 text-amber-400"
          : "border-success/40 bg-success/10 text-success"
      }`}
    >
      {status}
    </span>
  );
}
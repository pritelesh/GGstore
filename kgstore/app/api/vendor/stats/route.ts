import { NextResponse } from "next/server";
import {
  ensureStore,
  getVendor,
  getVendorByUserId,
  listOrders,
  listProducts,
  listWithdrawals,
} from "@/lib/server/store";
import { getSession } from "@/lib/server/auth";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "vendor") {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }

  await ensureStore();
  const vendor = session.vendorId
    ? getVendor(session.vendorId)
    : getVendorByUserId(session.id);

  if (!vendor) {
    return NextResponse.json({ ok: false, message: "Vendor profile not found." }, { status: 404 });
  }

  const orders = listOrders({ as: "vendor", vendorId: vendor.id });
  const products = listProducts({ vendorId: vendor.id });
  const withdrawals = listWithdrawals({ vendorId: vendor.id });

  const pendingWithdrawals = withdrawals.filter((w) => w.status === "Pending");
  const pendingBalance = pendingWithdrawals.reduce((sum, w) => sum + w.amount, 0);
  const sales = orders
    .filter((o) => o.vendorId === vendor.id)
    .reduce((sum, o) => sum + o.total, 0);
  const sold = products.reduce((sum, p) => sum + (p.sold ?? 0), 0);

  return NextResponse.json({
    ok: true,
    vendor,
    stats: {
      sold,
      sales,
      balance: vendor.balance,
      pendingBalance,
      orders: orders.length,
      pendingProducts: products.filter((p) => p.status === "pending").length,
    },
  });
}
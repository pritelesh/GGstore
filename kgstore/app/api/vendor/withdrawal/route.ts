import { NextResponse } from "next/server";
import {
  createWithdrawal,
  ensureStore,
  getVendor,
  listWithdrawals,
} from "@/lib/server/store";
import { getSession } from "@/lib/server/auth";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "vendor") {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }
  if (!session.vendorId) {
    return NextResponse.json({ ok: false, message: "No vendor profile linked." }, { status: 403 });
  }

  await ensureStore();
  const withdrawals = listWithdrawals({ vendorId: session.vendorId });
  return NextResponse.json({ ok: true, withdrawals });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "vendor") {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }
  if (!session.vendorId) {
    return NextResponse.json({ ok: false, message: "No vendor profile linked." }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const amount = Number(body?.amount);
  const method = typeof body?.method === "string" ? body.method.trim() : "";
  const account = typeof body?.account === "string" ? body.account : undefined;

  if (!Number.isFinite(amount) || amount <= 0) {
    return NextResponse.json({ ok: false, message: "Enter a valid amount." }, { status: 400 });
  }
  if (!method) {
    return NextResponse.json({ ok: false, message: "Select a withdrawal method." }, { status: 400 });
  }

  await ensureStore();
  const vendor = getVendor(session.vendorId);
  if (!vendor) {
    return NextResponse.json({ ok: false, message: "Vendor profile not found." }, { status: 404 });
  }
  if (amount > vendor.balance) {
    return NextResponse.json(
      { ok: false, message: `Requested ৳${amount.toLocaleString()} exceeds your available balance of ৳${vendor.balance.toLocaleString()}.` },
      { status: 400 }
    );
  }

  const withdrawal = await createWithdrawal({
    vendorId: vendor.id,
    amount,
    method,
    account,
  });

  return NextResponse.json({ ok: true, message: "Withdrawal request submitted.", withdrawal }, { status: 201 });
}
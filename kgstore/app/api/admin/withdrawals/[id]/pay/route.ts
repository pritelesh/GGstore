import { NextResponse } from "next/server";
import { ensureStore, getWithdrawal, payWithdrawal } from "@/lib/server/store";
import { getSession } from "@/lib/server/auth";

export async function POST(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }

  await ensureStore();
  const withdrawal = getWithdrawal(params.id);
  if (!withdrawal) {
    return NextResponse.json({ ok: false, message: "Withdrawal not found." }, { status: 404 });
  }

  const updated = await payWithdrawal(params.id);
  return NextResponse.json({ ok: true, message: "Withdrawal marked as paid.", withdrawal: updated });
}
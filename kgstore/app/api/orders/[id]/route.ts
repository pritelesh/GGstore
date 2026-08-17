import { NextResponse } from "next/server";
import { ensureStore, getOrderById } from "@/lib/server/store";
import { getSession } from "@/lib/server/auth";

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const session = await getSession();
  await ensureStore();

  const order = getOrderById(params.id);
  if (!order) {
    return NextResponse.json({ ok: false, message: "Order not found." }, { status: 404 });
  }

  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }

  const canView =
    session.role === "admin" ||
    (session.role === "vendor" && order.vendorId === session.vendorId) ||
    (session.role === "customer" && order.userId === session.id);

  if (!canView) {
    return NextResponse.json({ ok: false, message: "Not your order." }, { status: 403 });
  }

  return NextResponse.json({ ok: true, order });
}
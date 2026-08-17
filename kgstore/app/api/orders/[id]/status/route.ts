import { NextResponse } from "next/server";
import { advanceOrderStatus, ensureStore, getOrderById } from "@/lib/server/store";
import { getSession } from "@/lib/server/auth";

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await getSession();
  if (!session || (session.role !== "vendor" && session.role !== "admin")) {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }

  await ensureStore();
  const order = getOrderById(params.id);
  if (!order) {
    return NextResponse.json({ ok: false, message: "Order not found." }, { status: 404 });
  }

  if (session.role === "vendor" && order.vendorId !== session.vendorId) {
    return NextResponse.json({ ok: false, message: "Not your order." }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const courierName = typeof body?.courierName === "string" ? body.courierName.trim() : "";
  const trackingId = typeof body?.trackingId === "string" ? body.trackingId.trim() : "";
  const trackingUrl = typeof body?.trackingUrl === "string" ? body.trackingUrl.trim() : "";

  const updated = await advanceOrderStatus(params.id, {
    ...(courierName ? { courierName } : {}),
    ...(trackingId ? { trackingId } : {}),
    ...(trackingUrl ? { trackingUrl } : {}),
  });

  return NextResponse.json({ ok: true, order: updated });
}
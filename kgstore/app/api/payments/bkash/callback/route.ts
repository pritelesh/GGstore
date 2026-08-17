import { NextResponse } from "next/server";
import {
  ensureStore,
  getOrderById,
  markOrderFailed,
  markOrderPaid,
} from "@/lib/server/store";
import { bkashExecutePayment } from "@/lib/server/payments";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const orderId = searchParams.get("orderId");
  const paymentId = searchParams.get("paymentID");
  const simulated = searchParams.get("simulated") === "1";

  if (!orderId) {
    return NextResponse.json({ ok: false, message: "Missing orderId." }, { status: 400 });
  }

  await ensureStore();
  const order = getOrderById(orderId);

  let paid = simulated;
  if (!simulated && paymentId) {
    try {
      paid = await bkashExecutePayment(paymentId);
    } catch {
      paid = false;
    }
  }

  if (paid) await markOrderPaid(orderId);
  else await markOrderFailed(orderId);

  if (order) {
    return NextResponse.redirect(
      new URL(`/checkout/success?orderId=${order.id}&paid=${paid ? "1" : "0"}`, request.url)
    );
  }
  return NextResponse.redirect(new URL("/checkout?error=payment", request.url));
}
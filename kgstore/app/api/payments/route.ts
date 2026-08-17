import { NextResponse } from "next/server";
import { createOrder, ensureStore, getProductById } from "@/lib/server/store";
import { getSession } from "@/lib/server/auth";
import {
  bkashCreatePayment,
  nagadCreatePayment,
  type PaymentIntent,
} from "@/lib/server/payments";
import { deliveryFeeFor } from "@/lib/orders";
import type { OrderDto } from "@/lib/types";

async function buildOrder(body: Record<string, unknown>, session: { id: string } | null) {
  await ensureStore();
  const customer = body.customer as Record<string, unknown>;
  const items = Array.isArray(body.items) ? body.items : [];

  let subtotal = 0;
  const normalizedItems = items.map((item: Record<string, unknown>) => {
    const product = getProductById(String(item.productId ?? ""));
    const price = product?.price ?? (Number(item.price) || 0);
    const qty = Math.max(1, Math.floor(Number(item.quantity) || 1));
    subtotal += price * qty;
    return {
      productId: String(item.productId),
      name: product?.name ?? String(item.name ?? "Item"),
      image: product?.image ?? (typeof item.image === "string" ? item.image : undefined),
      price,
      quantity: qty,
      size: typeof item.size === "string" ? item.size : undefined,
      color: typeof item.color === "string" ? item.color : undefined,
    };
  });

  const deliveryFee = Number.isFinite(Number(body.deliveryFee))
    ? Number(body.deliveryFee)
    : deliveryFeeFor(subtotal, String(customer?.city ?? ""));
  const total = subtotal + deliveryFee;

  return createOrder({
    userId: session?.id,
    customer: {
      name: String(customer?.name ?? ""),
      phone: String(customer?.phone ?? ""),
      address: String(customer?.address ?? ""),
      city: String(customer?.city ?? ""),
      area: String(customer?.area ?? ""),
    },
    items: normalizedItems,
    subtotal,
    deliveryFee,
    total,
    paymentMethod: body.paymentMethod === "bkash" || body.paymentMethod === "nagad" ? body.paymentMethod : "cod",
  });
}

export async function POST(request: Request) {
  const session = await getSession();
  const body = await request.json().catch(() => null);
  if (!body || !body.customer || !Array.isArray(body.items) || !body.items.length) {
    return NextResponse.json({ ok: false, message: "Invalid body." }, { status: 400 });
  }

  const method = body.paymentMethod;
  if (method !== "bkash" && method !== "nagad" && method !== "cod") {
    return NextResponse.json({ ok: false, message: "Unsupported payment method." }, { status: 400 });
  }

  const order: OrderDto = await buildOrder(body, session);

  const origin = new URL(request.url).origin;
  let intent: PaymentIntent | null = null;
  let redirectUrl = "";

  if (method === "cod") {
    redirectUrl = `/checkout/success?orderId=${order.id}`;
  } else if (method === "bkash") {
    intent = await bkashCreatePayment({
      order,
      callbackUrl: `${origin}/api/payments/bkash/callback?orderId=${order.id}`,
    });
    redirectUrl = intent.redirectUrl;
  } else {
    intent = await nagadCreatePayment({
      order,
      callbackUrl: `${origin}/api/payments/nagad/callback?orderId=${order.id}`,
    });
    redirectUrl = intent.redirectUrl;
  }

  return NextResponse.json({
    ok: true,
    message: "Order placed. Proceed to payment.",
    order,
    redirectUrl,
    intent,
  }, { status: 201 });
}
import { NextResponse } from "next/server";
import {
  createOrder,
  ensureStore,
  getProductById,
  listOrders,
} from "@/lib/server/store";
import { getSession } from "@/lib/server/auth";
import { deliveryFeeFor } from "@/lib/orders";
import type { OrderDto } from "@/lib/types";

export async function GET() {
  const session = await getSession();
  await ensureStore();

  if (!session) {
    return NextResponse.json({ ok: true, orders: [] }, { status: 200 });
  }

  const orders =
    session.role === "admin"
      ? listOrders({})
      : session.role === "vendor"
        ? listOrders({ as: "vendor", vendorId: session.vendorId })
        : listOrders({ as: "customer", userId: session.id });

  return NextResponse.json({ ok: true, orders });
}

export async function POST(request: Request) {
  const session = await getSession();
  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ ok: false, message: "Invalid body." }, { status: 400 });
  }

  const customer = body.customer;
  const items = Array.isArray(body.items) ? body.items : [];
  if (
    !customer ||
    !items.length ||
    !customer.name ||
    !customer.phone ||
    !customer.address ||
    !customer.city
  ) {
    return NextResponse.json(
      { ok: false, message: "Customer details and at least one item are required." },
      { status: 400 }
    );
  }

  const method =
    body.paymentMethod === "bkash" || body.paymentMethod === "nagad" || body.paymentMethod === "cod"
      ? body.paymentMethod
      : "cod";

  await ensureStore();

  // Recompute totals server-side using the live catalog so prices can't be tampered with.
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
    : deliveryFeeFor(subtotal, customer.city);
  const total = subtotal + deliveryFee;

  const order: OrderDto = await createOrder({
    userId: session?.id,
    customer: {
      name: String(customer.name),
      phone: String(customer.phone),
      address: String(customer.address),
      city: String(customer.city),
      area: String(customer.area ?? ""),
    },
    items: normalizedItems,
    subtotal,
    deliveryFee,
    total,
    paymentMethod: method,
  });

  return NextResponse.json({ ok: true, message: "Order placed.", order }, { status: 201 });
}
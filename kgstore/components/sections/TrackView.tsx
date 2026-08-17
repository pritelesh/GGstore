"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  FiArrowLeft,
  FiCreditCard,
  FiClock,
  FiMapPin,
  FiPackage,
} from "react-icons/fi";
import { PAYMENT_METHODS, formatBDT, paymentStatusLabel } from "@/lib/orders";
import type { OrderDto } from "@/lib/types";
import OrderTracking, { OrderStatusBadge } from "./OrderTracking";

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  });
}

export default function TrackView({ orderId }: { orderId: string }) {
  const [order, setOrder] = useState<OrderDto | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "missing">(
    "loading"
  );
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch(`/api/orders/${orderId}`);
        const data = await res.json();
        if (!active) return;
        if (res.ok && data?.order) {
          setOrder(data.order);
          setStatus("ready");
        } else {
          setMessage(data?.message ?? "We couldn't find this order.");
          setStatus("missing");
        }
      } catch {
        if (!active) return;
        setMessage("Network error.");
        setStatus("missing");
      }
    })();
    return () => {
      active = false;
    };
  }, [orderId]);

  if (status === "loading") {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <p className="text-sm text-gray-400">Loading order…</p>
      </div>
    );
  }

  if (status === "missing" || !order) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="mx-auto max-w-md rounded-card border border-white/10 bg-navy-800/60 p-10 text-center shadow-neu-out">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-navy-700 shadow-neu-in">
            <FiPackage className="text-2xl text-gold-400" />
          </div>
          <h1 className="mt-5 font-heading text-2xl font-bold text-white">
            Order not found
          </h1>
          <p className="mt-2 text-sm text-gray-400">
            {message}{" "}
            <span className="font-mono text-gold-400">{orderId}</span>. It may
            have been placed from a different device or account.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/account/orders"
              className="rounded bg-gold-500 px-6 py-3 text-sm font-semibold text-navy-950 shadow-neu-out transition-all hover:shadow-neu-in"
            >
              My Orders
            </Link>
            <Link
              href="/"
              className="rounded bg-navy-700 px-6 py-3 text-sm font-medium text-gray-200 shadow-neu-out transition-all hover:text-gold-400 hover:shadow-neu-in"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <Link
        href="/account/orders"
        className="inline-flex items-center gap-2 text-sm text-gray-400 transition-colors hover:text-gold-400"
      >
        <FiArrowLeft className="text-base" />
        All orders
      </Link>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400">
            Tracking
          </p>
          <h1 className="mt-1 flex flex-wrap items-center gap-3 font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
            <span className="font-mono">{order.orderNumber}</span>
            <OrderStatusBadge status={order.status} />
          </h1>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-gray-500">
            <FiClock className="text-sm" />
            Placed {formatDateTime(order.placedAt)}
          </p>
        </div>
        <p className="font-heading text-2xl font-bold text-gold-400">
          {formatBDT(order.total)}
        </p>
      </div>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <OrderTracking status={order.status} courier={order.courier} />

          <div className="rounded-card border border-white/10 bg-navy-800 shadow-neu-out">
            <div className="flex items-center justify-between border-b border-white/10 p-5">
              <h2 className="font-heading font-bold text-white">Items</h2>
              <span className="text-xs text-gray-400">
                {order.items.length}{" "}
                {order.items.length === 1 ? "item" : "items"}
              </span>
            </div>
            <ul className="divide-y divide-white/5">
              {order.items.map((item, i) => (
                <li
                  key={`${item.productId}-${i}`}
                  className="flex items-center gap-4 p-5"
                >
                  <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded bg-navy-700">
                    {item.image && (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/product/${item.productId}`}
                      className="line-clamp-1 text-sm font-medium text-white transition-colors hover:text-gold-400"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-gray-500">
                      {[item.color, item.size].filter(Boolean).join(" / ") ||
                        "Default"}{" "}
                      · {item.quantity} × {formatBDT(item.price)}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-white">
                    {formatBDT(item.price * item.quantity)}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-28">
          <div className="rounded-card border border-white/10 bg-navy-800 p-5 shadow-neu-out">
            <h2 className="flex items-center gap-2 font-heading font-bold text-white">
              <FiMapPin className="text-gold-400" />
              Delivery Address
            </h2>
            <p className="mt-3 text-sm font-semibold text-white">
              {order.customer.name}
            </p>
            <p className="text-xs text-gray-500">{order.customer.phone}</p>
            <p className="mt-2 text-sm leading-relaxed text-gray-300">
              {order.customer.address}, {order.customer.area},{" "}
              {order.customer.city}
            </p>
          </div>

          <div className="rounded-card border border-white/10 bg-navy-800 p-5 shadow-neu-out">
            <h2 className="flex items-center gap-2 font-heading font-bold text-white">
              <FiCreditCard className="text-gold-400" />
              Payment
            </h2>
            <p className="mt-3 text-sm font-semibold text-white">
              {PAYMENT_METHODS[order.payment.method].label}
              <span
                className={`ml-2 rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                  order.payment.status === "Paid"
                    ? "bg-success/15 text-success"
                    : order.payment.status === "Failed"
                      ? "bg-danger/15 text-danger"
                      : "bg-amber-500/15 text-amber-400"
                }`}
              >
                {paymentStatusLabel(order.payment)}
              </span>
            </p>
            <p className="mt-1 text-xs text-gray-500">
              {order.payment.method === "cod"
                ? "Pay in cash when your order is delivered."
                : order.payment.status === "Paid"
                  ? "Paid via " + PAYMENT_METHODS[order.payment.method].label + " wallet."
                  : "Awaiting confirmation from the payment gateway."}
            </p>
            <dl className="mt-4 space-y-2 border-t border-white/10 pt-4 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-gray-400">Subtotal</dt>
                <dd className="text-white">{formatBDT(order.subtotal)}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-gray-400">Delivery</dt>
                <dd className="text-white">
                  {order.deliveryFee === 0
                    ? "Free"
                    : formatBDT(order.deliveryFee)}
                </dd>
              </div>
              <div className="flex items-center justify-between border-t border-white/10 pt-2">
                <dt className="font-semibold text-white">Total</dt>
                <dd className="font-heading text-lg font-bold text-gold-400">
                  {formatBDT(order.total)}
                </dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}
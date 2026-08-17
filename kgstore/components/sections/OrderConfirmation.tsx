"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { FiAlertCircle, FiCheckCircle, FiPackage, FiTruck } from "react-icons/fi";
import { PAYMENT_METHODS, formatBDT } from "@/lib/orders";
import type { OrderDto } from "@/lib/types";

export default function OrderConfirmation({ orderId }: { orderId: string }) {
  const [order, setOrder] = useState<OrderDto | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch(`/api/orders/${orderId}`);
        const data = await res.json();
        if (active) {
          if (res.ok && data?.order) setOrder(data.order);
          else setError(data?.message ?? "Order could not be loaded.");
        }
      } catch {
        if (active) setError("Network error while loading your order.");
      }
    })();
    return () => {
      active = false;
    };
  }, [orderId]);

  const firstName = order?.customer.name.split(" ")[0] ?? "friend";

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-success/15 shadow-neu-in">
          <FiCheckCircle className="text-4xl text-success" />
        </div>
        <span className="mt-6 block text-[10px] font-medium uppercase tracking-[0.3em] text-gray-300">
          Order Confirmed
        </span>
        <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Thank you, {firstName}!
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-gray-400">
          Your order has been placed. We&apos;ll start preparing it right away
          and keep you updated along the way.
        </p>
      </div>

      {error && !order && (
        <div className="mx-auto mt-8 max-w-md rounded-card border border-danger/40 bg-danger/10 p-5 text-center text-sm text-danger">
          <FiAlertCircle className="mx-auto text-xl" />
          <p className="mt-2">{error}</p>
          <p className="mt-1 text-xs text-gray-400">
            Order ID <span className="font-mono text-gold-400">{orderId}</span>
          </p>
          <Link
            href="/auth?tab=login"
            className="mt-4 inline-block rounded bg-gold-500 px-5 py-2.5 text-sm font-semibold text-navy-950 shadow-neu-out transition-all hover:shadow-neu-in"
          >
            Log in to view your orders
          </Link>
        </div>
      )}

      {order && (
        <>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <SummaryTile
              label="Order ID"
              value={order.orderNumber}
              highlight
            />
            <SummaryTile
              label="Payment"
              value={PAYMENT_METHODS[order.payment.method].label}
            />
            <SummaryTile label="Total" value={formatBDT(order.total)} />
          </div>

          <div className="mt-6 rounded-card border border-white/10 bg-navy-800 shadow-neu-out">
            <div className="flex items-center justify-between border-b border-white/10 p-5">
              <h2 className="font-heading font-bold text-white">
                Order Items
              </h2>
              <span className="text-xs text-gray-400">
                {order.items.length}{" "}
                {order.items.length === 1 ? "item" : "items"}
              </span>
            </div>
            <ul className="divide-y divide-white/5">
              {order.items.map((item) => (
                <li
                  key={`${item.productId}-${item.size}-${item.color}`}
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
                    <p className="line-clamp-1 text-sm font-medium text-white">
                      {item.name}
                    </p>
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
            <div className="border-t border-white/10 bg-navy-900/40 p-5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400">Subtotal</span>
                <span className="text-white">{formatBDT(order.subtotal)}</span>
              </div>
              <div className="mt-2 flex items-center justify-between text-sm">
                <span className="text-gray-400">Delivery fee</span>
                <span className="text-white">
                  {order.deliveryFee === 0
                    ? "Free"
                    : formatBDT(order.deliveryFee)}
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3">
                <span className="font-semibold text-white">Total</span>
                <span className="font-heading text-xl font-bold text-gold-400">
                  {formatBDT(order.total)}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-card border border-white/10 bg-navy-800 p-5 text-sm shadow-neu-out">
            <div className="flex items-center gap-3">
              <FiPackage className="text-gold-400" />
              <div>
                <p className="font-semibold text-white">Delivering to</p>
                <p className="text-xs text-gray-400">
                  {order.customer.name} · {order.customer.phone}
                </p>
              </div>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-gray-400">
              {order.customer.address}, {order.customer.area}, {order.customer.city}
            </p>
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3 rounded-card border border-white/10 bg-navy-800 p-5 text-sm shadow-neu-out">
              <FiTruck className="text-gold-400" />
              <div>
                <p className="font-semibold text-white">
                  Estimated delivery
                </p>
                <p className="text-xs text-gray-400">
                  2–4 business days
                  {order.customer.city !== "Dhaka" &&
                    " (add 1–2 days outside Dhaka)"}
                </p>
              </div>
            </div>
            <Link
              href={`/track/${order.id}`}
              className="rounded bg-gold-500 px-6 py-3.5 text-center text-sm font-semibold text-navy-950 shadow-neu-out transition-all hover:shadow-neu-in"
            >
              Track Order
            </Link>
          </div>
        </>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-center gap-4 text-sm">
        <Link
          href="/account/orders"
          className="font-medium text-gold-400 transition-colors hover:text-gold-500"
        >
          View all orders
        </Link>
        <span className="text-gray-600">·</span>
        <Link
          href="/"
          className="font-medium text-gray-300 transition-colors hover:text-gold-400"
        >
          Continue shopping
        </Link>
      </div>
    </div>
  );
}

function SummaryTile({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="rounded-card border border-white/10 bg-navy-800 p-5 text-center shadow-neu-out">
      <p className="text-[10px] font-medium uppercase tracking-wider text-gray-500">
        {label}
      </p>
      <p
        className={`mt-1.5 font-heading text-lg font-bold ${
          highlight ? "text-gold-400" : "text-white"
        }`}
      >
        {value}
      </p>
    </div>
  );
}
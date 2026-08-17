"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { FiArrowRight, FiShoppingBag } from "react-icons/fi";
import { useSellerStore } from "@/store/seller";
import {
  type SellerOrder,
  type SellerOrderStatus,
  nextOrderStatus,
} from "@/lib/seller";
import { formatBDT } from "@/lib/orders";
import { OrderStatusBadge, PaymentBadge } from "./SellerBadges";

const TABS: Array<SellerOrderStatus | "All"> = [
  "All",
  "New",
  "Processing",
  "Ready to Ship",
  "Shipped",
  "Delivered",
  "Cancelled",
  "Returned",
];

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default function OrdersView() {
  const orders = useSellerStore((s) => s.orders);
  const [tab, setTab] = useState<SellerOrderStatus | "All">("All");

  useEffect(() => {
    void useSellerStore.getState().hydrate();
  }, []);

  const countFor = (t: SellerOrderStatus | "All") =>
    t === "All" ? orders.length : orders.filter((o) => o.status === t).length;

  const filtered = useMemo(
    () => orders.filter((o) => tab === "All" || o.status === tab),
    [orders, tab]
  );

  const sorted = [...filtered].sort(
    (a, b) => new Date(b.placedAt).getTime() - new Date(a.placedAt).getTime()
  );

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400">
            Fulfillment
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Orders
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Move orders through your fulfillment pipeline.
          </p>
        </div>
      </div>

      <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`shrink-0 rounded px-3.5 py-2 text-xs font-semibold transition-all ${
              tab === t
                ? "bg-gold-500 text-navy-950 shadow-neu-out"
                : "bg-navy-800 text-gray-400 shadow-neu-out hover:text-gold-400"
            }`}
          >
            {t}
            <span className={`ml-1.5 ${tab === t ? "text-navy-800" : "text-gray-500"}`}>
              {countFor(t)}
            </span>
          </button>
        ))}
      </div>

      {sorted.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-card border border-white/10 bg-navy-800/60 px-6 py-16 text-center shadow-neu-out">
          <FiShoppingBag className="text-3xl text-gray-600" />
          <p className="mt-3 text-sm font-medium text-white">No orders here</p>
          <p className="mt-1 text-xs text-gray-500">
            There are no orders in the {tab === "All" ? "store" : `"${tab}"`} tab yet.
          </p>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {sorted.map((order) => (
            <OrderRow key={order.id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
}

function OrderRow({ order }: { order: SellerOrder }) {
  const advanceOrder = useSellerStore((s) => s.advanceOrder);
  const [courier, setCourier] = useState("Steadfast");

  const next = nextOrderStatus(order.status);
  const nextIsShipped = next === "Shipped";

  const total = order.items.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  );

  const handleAdvance = () => {
    advanceOrder(order.id, {
      name: courier.trim() || "Steadfast",
      trackingId: "",
    });
  };

  return (
    <div className="rounded-card border border-white/10 bg-navy-800 p-5 shadow-neu-out">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-mono text-sm font-bold text-gold-400">
              {order.orderNumber}
            </span>
            <span className="text-xs text-gray-500">{formatDate(order.placedAt)}</span>
            <OrderStatusBadge status={order.status} />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <div className="flex -space-x-2.5">
              {order.items.slice(0, 3).map((item, i) => (
                <div
                  key={`${item.name}-${i}`}
                  className="relative h-11 w-9 overflow-hidden rounded border-2 border-navy-800 bg-navy-700"
                >
                  {item.image && (
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="36px"
                      className="object-cover"
                    />
                  )}
                </div>
              ))}
            </div>
            <div className="min-w-0">
              {order.items.map((item, i) => (
                <p key={i} className="truncate text-xs text-gray-300">
                  {item.name}
                  {item.variant && (
                    <span className="text-gray-500"> · {item.variant}</span>
                  )}{" "}
                  × {item.qty}
                </p>
              ))}
            </div>
          </div>
        </div>

        <div className="text-right">
          <p className="font-heading text-lg font-bold text-white">
            {formatBDT(total)}
          </p>
          <p className="mt-1 text-xs text-gray-500">
            {order.items.length} {order.items.length === 1 ? "item" : "items"}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-x-8 gap-y-3 border-t border-white/10 pt-4 text-xs">
        <div className="min-w-[200px]">
          <p className="font-semibold text-gray-300">Deliver to</p>
          <p className="mt-0.5 text-gray-500">
            {order.customer.name} · {order.customer.phone}
          </p>
          {order.courier && (
            <a
              href={order.courier.trackingUrl || "#"}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-block font-mono text-[11px] text-gold-400 hover:underline"
            >
              {order.courier.name}: {order.courier.trackingId}
            </a>
          )}
        </div>
        <div className="min-w-[140px]">
          <p className="font-semibold text-gray-300">Payment</p>
          <p className="mt-1 flex flex-wrap items-center gap-2">
            <span className="text-gray-500">{order.paymentMethod}</span>
            <PaymentBadge status={order.payment} />
          </p>
        </div>
      </div>

      {next && (
        <div className="mt-4 flex flex-wrap items-end justify-end gap-3 border-t border-white/10 pt-4">
          {nextIsShipped && (
            <label className="block">
              <span className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-gray-500">
                Courier
              </span>
              <select
                value={courier}
                onChange={(e) => setCourier(e.target.value)}
                className="rounded bg-navy-900 px-3 py-2.5 text-sm text-white shadow-neu-in outline-none focus:ring-2 focus:ring-gold-500/50"
              >
                <option>Steadfast</option>
                <option>Pathao</option>
                <option>RedX</option>
              </select>
            </label>
          )}
          {nextIsShipped && (
            <p className="w-full text-right text-[11px] text-gray-500">
              Shipment is created on the courier, then the tracking ID is
              attached to the order.
            </p>
          )}
          <button
            type="button"
            onClick={handleAdvance}
            className="inline-flex items-center gap-2 rounded bg-gold-500 px-5 py-2.5 text-sm font-semibold text-navy-950 shadow-neu-out transition-all hover:shadow-neu-in"
          >
            {nextIsShipped ? "Mark as Shipped" : `Mark as ${next}`}
            <FiArrowRight className="text-sm" />
          </button>
        </div>
      )}
    </div>
  );
}
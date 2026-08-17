"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { FiAlertCircle, FiChevronRight, FiPackage } from "react-icons/fi";
import { formatBDT } from "@/lib/orders";
import type { OrderDto } from "@/lib/types";
import { OrderStatusBadge } from "./OrderTracking";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

type LoadState = "loading" | "ready" | "error";

export default function OrdersList() {
  const [orders, setOrders] = useState<OrderDto[]>([]);
  const [state, setState] = useState<LoadState>("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/orders");
        const data = await res.json();
        if (!active) return;
        if (res.ok && data?.orders) {
          setOrders(data.orders);
          setState("ready");
        } else {
          setMessage(data?.message ?? "Could not load orders.");
          setState("error");
        }
      } catch {
        if (!active) return;
        setMessage("Network error while loading your orders.");
        setState("error");
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const sorted = [...orders].sort(
    (a, b) => new Date(b.placedAt).getTime() - new Date(a.placedAt).getTime()
  );

  if (state === "loading") {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <p className="text-sm text-gray-400">Loading your orders…</p>
      </div>
    );
  }

  if (state === "error") {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="mx-auto max-w-md rounded-card border border-white/10 bg-navy-800/60 p-10 text-center shadow-neu-out">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-navy-700 shadow-neu-in">
            <FiAlertCircle className="text-2xl text-danger" />
          </div>
          <h2 className="mt-5 font-heading text-xl font-bold text-white">
            Couldn&apos;t load orders
          </h2>
          <p className="mt-2 text-sm text-gray-400">{message}</p>
          <Link
            href="/auth?tab=login"
            className="mt-6 inline-block rounded bg-gold-500 px-6 py-3 text-sm font-semibold text-navy-950 shadow-neu-out transition-all hover:shadow-neu-in"
          >
            Log in to your account
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="text-center">
        <span className="inline-flex items-center rounded-full border border-gold-500/40 bg-white/5 px-4 py-1.5 text-[10px] font-medium uppercase tracking-[0.3em] text-gray-300">
          Account
        </span>
        <h1 className="mt-4 font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
          My Orders
        </h1>
      </div>

      {sorted.length === 0 ? (
        <div className="mx-auto mt-10 max-w-md rounded-card border border-white/10 bg-navy-800/60 p-10 text-center shadow-neu-out">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-navy-700 shadow-neu-in">
            <FiPackage className="text-2xl text-gold-400" />
          </div>
          <h2 className="mt-5 font-heading text-xl font-bold text-white">
            No orders yet
          </h2>
          <p className="mt-2 text-sm text-gray-400">
            When you place an order, it will show up here with live tracking.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/category/fashion"
              className="rounded bg-gold-500 px-6 py-3 text-sm font-semibold text-navy-950 shadow-neu-out transition-all hover:shadow-neu-in"
            >
              Browse Products
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {sorted.map((order) => (
            <Link
              key={order.id}
              href={`/track/${order.id}`}
              className="group flex items-center gap-4 rounded-card border border-white/10 bg-navy-800 p-5 shadow-neu-out transition-all hover:-translate-y-0.5 hover:border-white/25 hover:shadow-neu-in"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="font-mono text-sm font-bold text-gold-400">
                    {order.orderNumber}
                  </span>
                  <span className="text-xs text-gray-500">
                    {formatDate(order.placedAt)}
                  </span>
                  <OrderStatusBadge status={order.status} />
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <div className="flex -space-x-3">
                    {order.items.slice(0, 3).map((item, i) => (
                      <div
                        key={`${item.productId}-${i}`}
                        className="relative h-14 w-12 overflow-hidden rounded border-2 border-navy-800 bg-navy-700"
                      >
                        {item.image && (
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                  <p className="truncate text-xs text-gray-400">
                    {order.items.length}{" "}
                    {order.items.length === 1 ? "item" : "items"}
                    {order.items[0] && ` · ${order.items[0].name}`}
                  </p>
                </div>
              </div>
              <div className="shrink-0 text-right">
                <p className="font-heading text-lg font-bold text-white">
                  {formatBDT(order.total)}
                </p>
                <span className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-gray-400 transition-colors group-hover:text-gold-400">
                  Track order
                  <FiChevronRight className="text-sm transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
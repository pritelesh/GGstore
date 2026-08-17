"use client";

import { FiCheck, FiExternalLink } from "react-icons/fi";
import {
  ORDER_STATUS_FLOW,
  courierTrackUrl,
  type CourierInfo,
  type OrderStatus,
  statusIndex,
} from "@/lib/orders";

const STATUS_STYLES: Record<OrderStatus, string> = {
  "Order Placed": "border-gold-500/40 bg-gold-500/10 text-gold-400",
  "Payment Confirmed": "border-gold-500/40 bg-gold-500/10 text-gold-400",
  "Seller Processing": "border-amber-500/40 bg-amber-500/10 text-amber-400",
  Shipped: "border-violet-500/40 bg-violet-500/10 text-violet-400",
  "Out for Delivery": "border-teal-500/40 bg-teal-500/10 text-teal-400",
  Delivered: "border-success/40 bg-success/10 text-success",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${STATUS_STYLES[status]}`}
    >
      {status}
    </span>
  );
}

export default function OrderTracking({
  status,
  courier,
}: {
  status: OrderStatus;
  courier?: CourierInfo;
}) {
  const current = statusIndex(status);
  const progress = ((current + 1) / ORDER_STATUS_FLOW.length) * 100;

  return (
    <div className="rounded-card border border-white/10 bg-navy-800 p-6 shadow-neu-out">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-heading text-lg font-bold text-white">
          Order Progress
        </h2>
        <span className="text-xs font-semibold text-gold-400">
          {Math.round(progress)}%
        </span>
      </div>

      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-navy-700 shadow-neu-in">
        <div
          className="h-full rounded-full bg-gradient-to-r from-gold-500 to-gold-400 transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      <ol className="mt-6">
        {ORDER_STATUS_FLOW.map((step, i) => {
          const isDone = i < current;
          const isCurrent = i === current;
          const isLast = i === ORDER_STATUS_FLOW.length - 1;
          return (
            <li
              key={step}
              className={`relative flex gap-4 ${isLast ? "" : "pb-7"}`}
            >
              {!isLast && (
                <span
                  className={`absolute bottom-0 left-[15px] top-8 w-0.5 ${
                    i < current ? "bg-gold-500" : "bg-white/10"
                  }`}
                />
              )}
              <div
                className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                  isDone
                    ? "bg-gold-500 text-navy-950 shadow-neu-out"
                    : isCurrent
                      ? "border-2 border-gold-500 bg-navy-900"
                      : "border-2 border-white/15 bg-navy-900"
                }`}
                aria-hidden="true"
              >
                {isDone ? (
                  <FiCheck className="text-sm" />
                ) : isCurrent ? (
                  <>
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold-500/30" />
                    <span className="relative h-2.5 w-2.5 rounded-full bg-gold-500" />
                  </>
                ) : null}
              </div>
              <div className="min-w-0 flex-1 pt-1.5">
                <p
                  className={`text-sm font-semibold ${
                    isDone || isCurrent ? "text-gold-400" : "text-gray-500"
                  }`}
                >
                  {step}
                </p>
                <p className="text-xs text-gray-500">
                  {isDone
                    ? "Completed"
                    : isCurrent
                      ? "In progress"
                      : "Pending"}
                </p>
              </div>
            </li>
          );
        })}
      </ol>

      {courier && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded border border-white/10 bg-navy-900/60 p-4 shadow-neu-in">
          <div className="min-w-0">
            <p className="text-xs text-gray-400">
              Courier · <span className="font-semibold text-white">{courier.name}</span>
            </p>
            <p className="font-mono text-sm font-semibold text-gold-400">
              {courier.trackingId}
            </p>
          </div>
          {courierTrackUrl(courier) ? (
            <a
              href={courierTrackUrl(courier)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded bg-gold-500 px-4 py-2.5 text-sm font-semibold text-navy-950 shadow-neu-out transition-all hover:shadow-neu-in"
            >
              Track with {courier.name}
              <FiExternalLink className="text-sm" />
            </a>
          ) : (
            <span className="text-xs text-gray-400">
              Tracking link available soon
            </span>
          )}
        </div>
      )}
    </div>
  );
}
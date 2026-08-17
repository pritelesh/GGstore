"use client";

import { useEffect } from "react";
import Link from "next/link";
import {
  FiAlertCircle,
  FiAlertTriangle,
  FiCheckCircle,
  FiClock,
  FiDollarSign,
  FiLayers,
  FiPackage,
  FiPlusCircle,
  FiShoppingBag,
  FiTrendingUp,
  FiUpload,
  FiXCircle,
} from "react-icons/fi";
import { useSellerStore } from "@/store/seller";
import { formatBDT } from "@/lib/orders";

export default function DashboardView() {
  const vendorName = useSellerStore((s) => s.vendorName);
  const products = useSellerStore((s) => s.products);
  const orders = useSellerStore((s) => s.orders);
  const stats = useSellerStore((s) => s.stats);

  useEffect(() => {
    void useSellerStore.getState().hydrate();
  }, []);

  const live = products.filter((p) => p.status === "Live").length;
  const pending = products.filter((p) => p.status === "Pending Review").length;
  const rejected = products.filter((p) => p.status === "Rejected").length;
  const outOfStock = products.filter((p) => p.stock === 0).length;
  const lowStock = products.filter((p) => p.stock > 0 && p.stock <= 10).length;

  const cards = [
    { label: "Total Products", value: products.length.toLocaleString("en-IN"), icon: <FiPackage className="text-lg" />, accent: "text-sky-400" },
    { label: "Live Products", value: live.toLocaleString("en-IN"), icon: <FiCheckCircle className="text-lg" />, accent: "text-success" },
    { label: "Pending Products", value: pending.toLocaleString("en-IN"), icon: <FiClock className="text-lg" />, accent: "text-amber-400" },
    { label: "Rejected Products", value: rejected.toLocaleString("en-IN"), icon: <FiXCircle className="text-lg" />, accent: "text-danger" },
    { label: "Out-of-Stock", value: outOfStock.toLocaleString("en-IN"), icon: <FiAlertTriangle className="text-lg" />, accent: "text-danger" },
    { label: "Low Stock", value: lowStock.toLocaleString("en-IN"), icon: <FiAlertCircle className="text-lg" />, accent: "text-orange-400" },
    { label: "Total Orders", value: orders.length.toLocaleString("en-IN"), icon: <FiShoppingBag className="text-lg" />, accent: "text-violet-400" },
    { label: "Sold Products", value: stats.sold.toLocaleString("en-IN"), icon: <FiLayers className="text-lg" />, accent: "text-fuchsia-400" },
    { label: "Total Sales", value: formatBDT(stats.sales), icon: <FiTrendingUp className="text-lg" />, accent: "text-gold-400" },
    { label: "Available Balance", value: formatBDT(stats.balance), icon: <FiDollarSign className="text-lg" />, accent: "text-gold-400" },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400">
            Seller Dashboard
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Welcome back, {vendorName || "Seller"}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Here&apos;s what&apos;s happening in your store today.
          </p>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-card border border-white/5 bg-navy-800 p-4 shadow-neu-out transition-all hover:-translate-y-0.5 hover:border-white/15 sm:p-5"
          >
            <div
              className={`flex h-10 w-10 items-center justify-center rounded bg-navy-700 shadow-neu-in ${card.accent}`}
            >
              {card.icon}
            </div>
            <p className="mt-4 font-heading text-2xl font-bold tracking-tight text-white">
              {card.value}
            </p>
            <p className="mt-1 text-xs text-gray-400">{card.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-10">
        <h2 className="font-heading text-lg font-bold text-white">
          Quick Actions
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <QuickCard
            href="/seller/products/new"
            icon={<FiPlusCircle className="text-xl text-gold-400" />}
            title="Add a product"
            subtitle="List a new item for review"
          />
          <QuickCard
            href="/seller/products/bulk-upload"
            icon={<FiUpload className="text-xl text-gold-400" />}
            title="Bulk upload"
            subtitle="Add many products at once"
          />
          <QuickCard
            href="/seller/orders"
            icon={<FiShoppingBag className="text-xl text-gold-400" />}
            title="Process orders"
            subtitle={`${orders.filter((o) => o.status === "New").length} new order${orders.filter((o) => o.status === "New").length === 1 ? "" : "s"} waiting`}
          />
        </div>
      </div>
    </div>
  );
}

function QuickCard({
  href,
  icon,
  title,
  subtitle,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-4 rounded-card border border-white/10 bg-navy-800 p-5 shadow-neu-out transition-all hover:-translate-y-0.5 hover:border-gold-500/40 hover:shadow-neu-in"
    >
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded bg-navy-700 shadow-neu-in">
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-white">{title}</span>
        <span className="block truncate text-xs text-gray-500">
          {subtitle}
        </span>
      </span>
    </Link>
  );
}
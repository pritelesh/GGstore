"use client";

import { useEffect } from "react";
import Link from "next/link";
import {
  FiAlertCircle,
  FiCheckCircle,
  FiClock,
  FiDollarSign,
  FiPackage,
  FiShoppingBag,
  FiTrendingUp,
  FiUsers,
} from "react-icons/fi";
import { useAdminStore, hydrateAdminStore } from "@/store/admin";
import { formatBDT } from "@/lib/orders";

export default function AdminDashboardView() {
  const vendors = useAdminStore((s) => s.vendors);
  const products = useAdminStore((s) => s.products);
  const withdrawals = useAdminStore((s) => s.withdrawals);
  const revenue = useAdminStore((s) => s.revenue);
  const ordersCount = useAdminStore((s) => s.ordersCount);

  useEffect(() => {
    void hydrateAdminStore();
  }, []);

  const pendingVendors = vendors.filter(
    (v) => v.status === "Pending Verification"
  ).length;
  const pendingProducts = products.filter(
    (p) => p.status === "Pending Review"
  ).length;
  const pendingWithdrawals = withdrawals.filter(
    (w) => w.status === "Pending"
  );

  const cards = [
    { label: "Total Vendors", value: vendors.length.toLocaleString("en-IN"), icon: <FiUsers className="text-lg" />, accent: "text-sky-400", href: "/admin/vendors" },
    { label: "Pending Vendor Verifications", value: pendingVendors.toLocaleString("en-IN"), icon: <FiClock className="text-lg" />, accent: "text-amber-400", href: "/admin/vendors" },
    { label: "Total Products", value: products.length.toLocaleString("en-IN"), icon: <FiPackage className="text-lg" />, accent: "text-violet-400", href: "/admin/products" },
    { label: "Pending Product Approvals", value: pendingProducts.toLocaleString("en-IN"), icon: <FiCheckCircle className="text-lg" />, accent: "text-gold-400", href: "/admin/products" },
    { label: "Total Orders", value: ordersCount.toLocaleString("en-IN"), icon: <FiShoppingBag className="text-lg" />, accent: "text-teal-400", href: "/admin/vendors" },
    { label: "Total Platform Revenue", value: formatBDT(revenue), icon: <FiTrendingUp className="text-lg" />, accent: "text-gold-400", href: "/admin/dashboard" },
    { label: "Pending Withdrawals", value: `${pendingWithdrawals.length} · ${formatBDT(pendingWithdrawals.reduce((s, w) => s + w.amount, 0))}`, icon: <FiAlertCircle className="text-lg" />, accent: "text-orange-400", href: "/admin/withdrawals" },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400">
            Admin Dashboard
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Platform Overview
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Monitor vendors, approvals and payouts across KGSTORE.
          </p>
        </div>
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-2 rounded bg-gold-500 px-5 py-2.5 text-sm font-semibold text-navy-950 shadow-neu-out transition-all hover:shadow-neu-in"
        >
          <FiDollarSign className="text-base" />
          Review Products
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="rounded-card border border-white/5 bg-navy-800 p-4 shadow-neu-out transition-all hover:-translate-y-0.5 hover:border-white/15 sm:p-5"
          >
            <div
              className={`flex h-10 w-10 items-center justify-center rounded bg-navy-700 shadow-neu-in ${card.accent}`}
            >
              {card.icon}
            </div>
            <p className="mt-4 break-words font-heading text-xl font-bold leading-tight tracking-tight text-white sm:text-2xl">
              {card.value}
            </p>
            <p className="mt-1 text-xs text-gray-400">{card.label}</p>
          </Link>
        ))}
      </div>

      <div className="mt-10 grid gap-4 lg:grid-cols-2">
        <div className="rounded-card border border-white/10 bg-navy-800 p-6 shadow-neu-out">
          <h2 className="flex items-center gap-2 font-heading font-bold text-white">
            <FiUsers className="text-gold-400" />
            Vendor Actions
          </h2>
          <p className="mt-1 text-xs text-gray-500">
            {pendingVendors} vendor{pendingVendors === 1 ? "" : "s"} waiting for verification.
          </p>
          <Link
            href="/admin/vendors"
            className="mt-4 inline-flex items-center gap-2 rounded bg-navy-700 px-4 py-2.5 text-sm font-medium text-gray-200 shadow-neu-out transition-all hover:text-gold-400 hover:shadow-neu-in"
          >
            Go to Vendor Verification
          </Link>
        </div>
        <div className="rounded-card border border-white/10 bg-navy-800 p-6 shadow-neu-out">
          <h2 className="flex items-center gap-2 font-heading font-bold text-white">
            <FiAlertCircle className="text-gold-400" />
            Pending Withdrawals
          </h2>
          <p className="mt-1 text-xs text-gray-500">
            {pendingWithdrawals.length} request{pendingWithdrawals.length === 1 ? "" : "s"} totaling{" "}
            <span className="text-gold-400">
              {formatBDT(pendingWithdrawals.reduce((s, w) => s + w.amount, 0))}
            </span>{" "}
            awaiting payout.
          </p>
          <Link
            href="/admin/withdrawals"
            className="mt-4 inline-flex items-center gap-2 rounded bg-navy-700 px-4 py-2.5 text-sm font-medium text-gray-200 shadow-neu-out transition-all hover:text-gold-400 hover:shadow-neu-in"
          >
            Review Withdrawals
          </Link>
        </div>
      </div>
    </div>
  );
}
"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  FiCheck,
  FiCreditCard,
  FiFileText,
  FiSearch,
  FiUser,
  FiX,
  FiXCircle,
} from "react-icons/fi";
import { useAdminStore, hydrateAdminStore } from "@/store/admin";
import type { AdminVendor, VendorStatus } from "@/lib/admin";
import { VendorStatusBadge } from "./AdminBadges";

type VendorFilter = "All" | VendorStatus;
const FILTERS: VendorFilter[] = [
  "All",
  "Pending Verification",
  "Verified",
  "Suspended",
  "Rejected",
];

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default function VendorsView() {
  const vendors = useAdminStore((s) => s.vendors);
  const setVendorStatus = useAdminStore((s) => s.setVendorStatus);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<VendorFilter>("All");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    void hydrateAdminStore();
  }, []);

  const selected = vendors.find((v) => v.id === selectedId) ?? null;

  const countFor = (f: VendorFilter) =>
    f === "All" ? vendors.length : vendors.filter((v) => v.status === f).length;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return vendors.filter((v) => {
      const okFilter = filter === "All" || v.status === filter;
      const okQuery =
        !q ||
        v.storeName.toLowerCase().includes(q) ||
        v.ownerName.toLowerCase().includes(q) ||
        v.email.toLowerCase().includes(q);
      return okFilter && okQuery;
    });
  }, [vendors, query, filter]);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400">
            Marketplace · Vendors
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Vendors
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Review applications and manage vendor accounts.
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative sm:max-w-xs sm:flex-1">
          <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search store, owner, email..."
            className="w-full rounded bg-navy-800 py-2.5 pl-10 pr-4 text-sm text-white placeholder-gray-500 shadow-neu-out outline-none transition-colors focus:ring-2 focus:ring-gold-500/50"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded px-3.5 py-2 text-xs font-semibold transition-all ${
                filter === f
                  ? "bg-gold-500 text-navy-950 shadow-neu-out"
                  : "bg-navy-800 text-gray-400 shadow-neu-out hover:text-gold-400"
              }`}
            >
              {f === "All" ? "All" : f}
              <span className={`ml-1.5 ${filter === f ? "text-navy-800" : "text-gray-500"}`}>
                {countFor(f)}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 overflow-hidden rounded-card border border-white/10 bg-navy-800 shadow-neu-out">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <FiUser className="text-3xl text-gray-600" />
            <p className="mt-3 text-sm font-medium text-white">No vendors found</p>
            <p className="mt-1 text-xs text-gray-500">
              Try a different search or filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-gray-500">
                  <th className="px-5 py-3.5 font-medium">Vendor</th>
                  <th className="px-5 py-3.5 font-medium">Owner</th>
                  <th className="px-5 py-3.5 font-medium">Category</th>
                  <th className="px-5 py-3.5 font-medium">Joined</th>
                  <th className="px-5 py-3.5 font-medium">Status</th>
                  <th className="px-5 py-3.5 text-right font-medium">Review</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map((vendor) => (
                  <tr
                    key={vendor.id}
                    className="cursor-pointer transition-colors hover:bg-white/[0.03]"
                    onClick={() => setSelectedId(vendor.id)}
                  >
                    <td className="px-5 py-4">
                      <p className="font-medium text-white">{vendor.storeName}</p>
                      <p className="text-xs text-gray-500">{vendor.email}</p>
                    </td>
                    <td className="px-5 py-4 text-gray-300">{vendor.ownerName}</td>
                    <td className="px-5 py-4 text-gray-300">{vendor.category}</td>
                    <td className="px-5 py-4 text-gray-400">
                      {formatDate(vendor.joinedAt)}
                    </td>
                    <td className="px-5 py-4">
                      <VendorStatusBadge status={vendor.status} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-gold-400">
                        Review
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && (
        <VendorDetail
          vendor={selected}
          onAction={(status) => setVendorStatus(selected.id, status)}
          onClose={() => setSelectedId(null)}
        />
      )}
    </div>
  );
}

function VendorDetail({
  vendor,
  onAction,
  onClose,
}: {
  vendor: AdminVendor;
  onAction: (status: VendorStatus) => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4">
      <div
        className="absolute inset-0 bg-navy-950/80 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative z-10 flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-card bg-navy-900 shadow-neu-out sm:rounded-card">
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div className="flex items-center gap-3">
            <div>
              <p className="font-heading text-lg font-bold text-white">
                {vendor.storeName}
              </p>
              <p className="text-xs text-gray-500">
                Seller application · joined {formatDate(vendor.joinedAt)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <VendorStatusBadge status={vendor.status} />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close vendor details"
              className="flex h-9 w-9 items-center justify-center rounded bg-navy-800 text-gray-400 shadow-neu-out transition-all hover:text-danger hover:shadow-neu-in"
            >
              <FiX className="text-lg" />
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          <div>
            <SectionTitle icon={<FiUser className="text-gold-400" />}>
              Store Information
            </SectionTitle>
            <dl className="mt-3 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
              <Info label="Owner name" value={vendor.ownerName} />
              <Info label="Email" value={vendor.email} />
              <Info label="Phone" value={vendor.phone} />
              <Info label="Category" value={vendor.category} />
              <Info label="Address" value={vendor.shopAddress} wide />
              <Info label="About" value={vendor.description} wide />
            </dl>
          </div>

          <div>
            <SectionTitle icon={<FiCreditCard className="text-gold-400" />}>
              NID Information
            </SectionTitle>
            <dl className="mt-3 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
              <Info label="NID holder" value={vendor.nid.name} />
              <Info label="NID number" value={vendor.nid.number} />
            </dl>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <DocCard title="NID front" src={vendor.nid.frontImage} />
              <DocCard title="NID back" src={vendor.nid.backImage} />
            </div>
          </div>

          <div>
            <SectionTitle icon={<FiFileText className="text-gold-400" />}>
              Business Documents
            </SectionTitle>
            <dl className="mt-3 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
              <Info label="Trade license" value={vendor.business.tradeLicense} />
              <Info label="TIN" value={vendor.business.tin ?? "—"} />
              <Info label="Bank" value={vendor.business.bankName} />
              <Info
                label="Bank account"
                value={vendor.business.bankAccount}
              />
            </dl>
          </div>
        </div>

        <div className="border-t border-white/10 bg-navy-900/80 px-6 py-4">
          <p className="mb-3 text-xs text-gray-500">
            {vendor.status === "Pending Verification"
              ? "This application is waiting for your decision."
              : `Current status: ${vendor.status}.`}
          </p>
          <div className="flex flex-wrap justify-end gap-2">
            {vendor.status !== "Verified" && (
              <button
                type="button"
                onClick={() => onAction("Verified")}
                className="inline-flex items-center gap-1.5 rounded bg-success px-4 py-2.5 text-sm font-semibold text-navy-950 shadow-neu-out transition-all hover:shadow-neu-in"
              >
                <FiCheck className="text-sm" />
                Approve
              </button>
            )}
            {vendor.status !== "Rejected" && (
              <button
                type="button"
                onClick={() => onAction("Rejected")}
                className="inline-flex items-center gap-1.5 rounded bg-danger px-4 py-2.5 text-sm font-semibold text-white shadow-neu-out transition-all hover:shadow-neu-in"
              >
                <FiXCircle className="text-sm" />
                Reject
              </button>
            )}
            {vendor.status !== "Suspended" && (
              <button
                type="button"
                onClick={() => onAction("Suspended")}
                className="inline-flex items-center gap-1.5 rounded bg-amber-500 px-4 py-2.5 text-sm font-semibold text-navy-950 shadow-neu-out transition-all hover:shadow-neu-in"
              >
                Suspend
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function SectionTitle({
  icon,
  children,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <h3 className="flex items-center gap-2 font-heading text-sm font-bold text-white">
      {icon}
      {children}
    </h3>
  );
}

function Info({
  label,
  value,
  wide,
}: {
  label: string;
  value: string;
  wide?: boolean;
}) {
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <dt className="text-xs text-gray-500">{label}</dt>
      <dd className="mt-0.5 text-gray-200">{value}</dd>
    </div>
  );
}

function DocCard({ title, src }: { title: string; src: string }) {
  return (
    <div className="overflow-hidden rounded-card border border-white/10 bg-navy-800">
      <div className="relative aspect-[4/3] w-full">
        <Image
          src={src}
          alt={title}
          fill
          sizes="(max-width: 640px) 100vw, 300px"
          className="object-cover"
        />
      </div>
      <p className="px-3 py-2 text-xs text-gray-400">{title}</p>
    </div>
  );
}
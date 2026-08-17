"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  FiCheck,
  FiEye,
  FiImage,
  FiX,
  FiXCircle,
} from "react-icons/fi";
import { useAdminStore, hydrateAdminStore } from "@/store/admin";
import type { AdminProduct } from "@/lib/admin";
import { formatBDT } from "@/lib/orders";
import { ApprovalBadge } from "./AdminBadges";

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default function ProductApprovals() {
  const products = useAdminStore((s) => s.products);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    void hydrateAdminStore();
  }, []);

  const pending = useMemo(
    () =>
      products
        .filter((p) => p.status === "Pending Review")
        .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()),
    [products]
  );

  const decided = useMemo(
    () => products.filter((p) => p.status !== "Pending Review"),
    [products]
  );

  const selected = products.find((p) => p.id === selectedId) ?? null;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400">
            Marketplace · Product Approvals
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Products
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {pending.length} product{pending.length === 1 ? "" : "s"} waiting for approval.
          </p>
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-card border border-white/10 bg-navy-800 shadow-neu-out">
        {pending.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <FiCheck className="text-3xl text-success" />
            <p className="mt-3 text-sm font-medium text-white">
              Approval queue is clear
            </p>
            <p className="mt-1 text-xs text-gray-500">
              No products are waiting for review right now.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-gray-500">
                  <th className="px-5 py-3.5 font-medium">Product</th>
                  <th className="px-5 py-3.5 font-medium">Vendor</th>
                  <th className="px-5 py-3.5 font-medium">Price</th>
                  <th className="px-5 py-3.5 font-medium">Category</th>
                  <th className="px-5 py-3.5 font-medium">Submitted</th>
                  <th className="px-5 py-3.5 font-medium">Status</th>
                  <th className="px-5 py-3.5 text-right font-medium">Review</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {pending.map((product) => (
                  <tr
                    key={product.id}
                    className="cursor-pointer transition-colors hover:bg-white/[0.03]"
                    onClick={() => setSelectedId(product.id)}
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded bg-navy-700">
                          {product.images[0] && (
                            <Image
                              src={product.images[0]}
                              alt={product.name}
                              fill
                              sizes="40px"
                              className="object-cover"
                            />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="line-clamp-1 font-medium text-white">
                            {product.name}
                          </p>
                          <p className="text-xs text-gray-500">{product.sku}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-gray-300">{product.vendor}</td>
                    <td className="px-5 py-4 font-semibold text-gold-400">
                      {formatBDT(product.price)}
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-gray-300">{product.category}</p>
                      <p className="text-xs text-gray-500">{product.subcategory}</p>
                    </td>
                    <td className="px-5 py-4 text-gray-400">
                      {formatDate(product.submittedAt)}
                    </td>
                    <td className="px-5 py-4">
                      <ApprovalBadge status={product.status} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-gold-400">
                        <FiEye className="text-sm" />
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

      {decided.length > 0 && (
        <div className="mt-8">
          <h2 className="font-heading text-lg font-bold text-white">
            Recently Decided
          </h2>
          <div className="mt-4 overflow-hidden rounded-card border border-white/10 bg-navy-800 shadow-neu-out">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-gray-500">
                    <th className="px-5 py-3.5 font-medium">Product</th>
                    <th className="px-5 py-3.5 font-medium">Vendor</th>
                    <th className="px-5 py-3.5 font-medium">Price</th>
                    <th className="px-5 py-3.5 font-medium">Status</th>
                    <th className="px-5 py-3.5 font-medium">Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {decided.map((product) => (
                    <tr
                      key={product.id}
                      className="cursor-pointer transition-colors hover:bg-white/[0.03]"
                      onClick={() => setSelectedId(product.id)}
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded bg-navy-700">
                            {product.images[0] && (
                              <Image
                                src={product.images[0]}
                                alt={product.name}
                                fill
                                sizes="40px"
                                className="object-cover"
                              />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="line-clamp-1 font-medium text-white">
                              {product.name}
                            </p>
                            <p className="text-xs text-gray-500">{product.sku}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-gray-300">{product.vendor}</td>
                      <td className="px-5 py-4 font-semibold text-gold-400">
                        {formatBDT(product.price)}
                      </td>
                      <td className="px-5 py-4">
                        <ApprovalBadge status={product.status} />
                      </td>
                      <td className="px-5 py-4">
                        {product.status === "Rejected" ? (
                          <p className="line-clamp-2 text-xs text-danger">
                            {product.rejectionReason ?? "Rejected by admin."}
                          </p>
                        ) : (
                          <p className="text-xs text-gray-500">Approved and live.</p>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {selected && (
        <ProductDetailModal
          product={selected}
          onClose={() => setSelectedId(null)}
        />
      )}
    </div>
  );
}

function ProductDetailModal({
  product,
  onClose,
}: {
  product: AdminProduct;
  onClose: () => void;
}) {
  const setProductStatus = useAdminStore((s) => s.setProductStatus);
  const [activeImage, setActiveImage] = useState(0);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState("");
  const [decided, setDecided] = useState<"approved" | "rejected" | null>(null);
  const [busy, setBusy] = useState(false);

  const isPending = product.status === "Pending Review";

  const handleApprove = async () => {
    setBusy(true);
    const ok = await setProductStatus(product.id, "Live");
    setBusy(false);
    if (!ok) return;
    setDecided("approved");
    setRejecting(false);
  };

  const handleReject = async () => {
    if (reason.trim().length === 0) {
      setReasonError("A rejection reason is required before rejecting.");
      return;
    }
    setBusy(true);
    const ok = await setProductStatus(product.id, "Rejected", reason.trim());
    setBusy(false);
    if (!ok) return;
    setDecided("rejected");
  };

  const currentImage = product.images[activeImage] ?? product.images[0];

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4">
      <div
        className="absolute inset-0 bg-navy-950/80 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative z-10 flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-card bg-navy-900 shadow-neu-out sm:rounded-card">
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div className="flex items-center gap-3">
            <div>
              <p className="font-heading text-lg font-bold text-white">
                {product.name}
              </p>
              <p className="text-xs text-gray-500">
                {product.vendor} · submitted {formatDate(product.submittedAt)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <ApprovalBadge status={product.status} />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close product details"
              className="flex h-9 w-9 items-center justify-center rounded bg-navy-800 text-gray-400 shadow-neu-out transition-all hover:text-danger hover:shadow-neu-in"
            >
              <FiX className="text-lg" />
            </button>
          </div>
        </div>

        <div className="grid flex-1 gap-5 overflow-y-auto px-6 py-5 sm:grid-cols-2">
          <div>
            {currentImage ? (
              <>
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-card border border-white/10 bg-navy-800">
                  <Image
                    src={currentImage}
                    alt={product.name}
                    fill
                    sizes="(max-width: 640px) 100vw, 400px"
                    className="object-cover"
                  />
                </div>
                {product.images.length > 1 && (
                  <div className="mt-2 flex gap-2">
                    {product.images.map((img, i) => (
                      <button
                        key={img}
                        type="button"
                        onClick={() => setActiveImage(i)}
                        className={`relative h-14 w-16 overflow-hidden rounded border transition-all ${
                          i === activeImage
                            ? "border-gold-500"
                            : "border-white/10 opacity-60 hover:opacity-100"
                        }`}
                      >
                        <Image
                          src={img}
                          alt={`${product.name} ${i + 1}`}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="flex aspect-[4/3] w-full flex-col items-center justify-center rounded-card border border-white/10 bg-navy-800 text-gray-500">
                <FiImage className="text-3xl" />
                <p className="mt-2 text-xs">No images uploaded</p>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="rounded border border-white/10 bg-navy-800 p-4">
              <div className="flex items-baseline justify-between">
                <p className="font-heading text-xl font-bold text-gold-400">
                  {formatBDT(product.price)}
                </p>
                {product.discountPrice && (
                  <p className="text-sm text-gray-500 line-through">
                    {formatBDT(product.discountPrice)}
                  </p>
                )}
              </div>
              <dl className="mt-3 space-y-2 text-sm">
                <Row label="Vendor" value={product.vendor} />
                <Row label="SKU" value={product.sku} mono />
                <Row label="Brand" value={product.brand} />
                <Row label="Category" value={`${product.category} · ${product.subcategory}`} />
                <Row label="Stock" value={product.stock.toLocaleString("en-IN")} />
                {product.weight && <Row label="Weight" value={product.weight} />}
                {product.warranty && <Row label="Warranty" value={product.warranty} />}
                {product.colors && product.colors.length > 0 && (
                  <Row label="Colors" value={product.colors.join(", ")} />
                )}
                {product.sizes && product.sizes.length > 0 && (
                  <Row label="Sizes" value={product.sizes.join(", ")} />
                )}
              </dl>
            </div>

            <div className="rounded border border-white/10 bg-navy-800 p-4">
              <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                Description
              </p>
              <p className="mt-2 text-sm leading-relaxed text-gray-300">
                {product.description}
              </p>
              {product.video && (
                <p className="mt-2 text-xs text-gray-500">
                  Video: <span className="text-gold-400">{product.video}</span>
                </p>
              )}
            </div>

            {!decided && product.status === "Rejected" && (
              <p className="rounded bg-danger/10 px-4 py-3 text-xs text-danger">
                Rejection reason: {product.rejectionReason}
              </p>
            )}

            {decided && (
              <div
                className={`rounded px-4 py-3 text-sm font-medium ${
                  decided === "approved"
                    ? "bg-success/10 text-success"
                    : "bg-danger/10 text-danger"
                }`}
              >
                {decided === "approved"
                  ? "Approved — this product is now Live."
                  : "Rejected — the reason was saved and shown to the vendor."}
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-white/10 bg-navy-900/80 px-6 py-4">
          {isPending ? (
            <div className="flex flex-wrap items-center gap-3">
              {rejecting ? (
                <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center">
                  <textarea
                    value={reason}
                    onChange={(e) => {
                      setReason(e.target.value);
                      if (reasonError) setReasonError("");
                    }}
                    rows={2}
                    placeholder="Reason for rejection (visible to the vendor)..."
                    className={`flex-1 resize-none rounded bg-navy-800 px-4 py-2.5 text-sm text-white placeholder-gray-500 shadow-neu-in outline-none focus:ring-2 focus:ring-gold-500/50 ${
                      reasonError ? "ring-2 ring-danger/70" : ""
                    }`}
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => void handleReject()}
                      disabled={busy}
                      className="rounded bg-danger px-4 py-2.5 text-sm font-semibold text-white shadow-neu-out transition-all hover:shadow-neu-in disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {busy ? "Rejecting…" : "Confirm Reject"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setRejecting(false)}
                      className="rounded bg-navy-800 px-4 py-2.5 text-sm font-medium text-gray-300 shadow-neu-out transition-all hover:text-gold-400"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => void handleApprove()}
                    disabled={busy}
                    className="inline-flex items-center gap-1.5 rounded bg-success px-5 py-2.5 text-sm font-semibold text-navy-950 shadow-neu-out transition-all hover:shadow-neu-in disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <FiCheck className="text-sm" />
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => setRejecting(true)}
                    disabled={busy}
                    className="inline-flex items-center gap-1.5 rounded bg-danger px-5 py-2.5 text-sm font-semibold text-white shadow-neu-out transition-all hover:shadow-neu-in disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <FiXCircle className="text-sm" />
                    Reject
                  </button>
                </>
              )}
            </div>
          ) : (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 rounded bg-navy-800 px-5 py-2.5 text-sm font-medium text-gray-300 shadow-neu-out transition-all hover:text-gold-400 hover:shadow-neu-in"
              >
                Close
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-xs text-gray-500">{label}</dt>
      <dd className={`text-right text-gray-200 ${mono ? "font-mono" : ""}`}>
        {value}
      </dd>
    </div>
  );
}
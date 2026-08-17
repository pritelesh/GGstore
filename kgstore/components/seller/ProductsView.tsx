"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { FiEdit2, FiPackage, FiPlus, FiSearch, FiTrash2 } from "react-icons/fi";
import { useSellerStore } from "@/store/seller";
import { formatBDT } from "@/lib/orders";
import { ProductStatusBadge } from "./SellerBadges";

type StatusFilter = "All" | "Live" | "Pending Review" | "Rejected";

const FILTERS: StatusFilter[] = ["All", "Live", "Pending Review", "Rejected"];

export default function ProductsView() {
  const products = useSellerStore((s) => s.products);
  const removeProduct = useSellerStore((s) => s.removeProduct);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<StatusFilter>("All");

  useEffect(() => {
    void useSellerStore.getState().hydrate();
  }, []);

  const countFor = (status: StatusFilter) =>
    status === "All"
      ? products.length
      : products.filter((p) => p.status === status).length;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      const matchesFilter = filter === "All" || p.status === filter;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [products, query, filter]);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400">
            Catalog
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Products
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {products.length} products in your catalog.
          </p>
        </div>
        <Link
          href="/seller/products/new"
          className="inline-flex items-center gap-2 rounded bg-gold-500 px-5 py-2.5 text-sm font-semibold text-navy-950 shadow-neu-out transition-all hover:shadow-neu-in"
        >
          <FiPlus className="text-base" />
          Add Product
        </Link>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative sm:max-w-xs sm:flex-1">
          <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, SKU, category..."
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
              {f}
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
            <FiPackage className="text-3xl text-gray-600" />
            <p className="mt-3 text-sm font-medium text-white">No products found</p>
            <p className="mt-1 text-xs text-gray-500">
              Try a different search or status filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-gray-500">
                  <th className="px-5 py-3.5 font-medium">Product</th>
                  <th className="px-5 py-3.5 font-medium">Category</th>
                  <th className="px-5 py-3.5 font-medium">Price</th>
                  <th className="px-5 py-3.5 font-medium">Stock</th>
                  <th className="px-5 py-3.5 font-medium">Status</th>
                  <th className="px-5 py-3.5 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map((product) => {
                  const out = product.stock === 0;
                  const low = !out && product.stock <= 10;
                  return (
                    <tr key={product.id} className="transition-colors hover:bg-white/[0.03]">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded bg-navy-700">
                            {product.image && (
                              <Image
                                src={product.image}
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
                      <td className="px-5 py-4">
                        <p className="text-gray-300">{product.category}</p>
                        {product.subcategory && (
                          <p className="text-xs text-gray-500">{product.subcategory}</p>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-semibold text-gold-400">
                          {formatBDT(product.price)}
                        </p>
                        {product.discountPrice && (
                          <p className="text-xs text-gray-500 line-through">
                            {formatBDT(product.discountPrice)}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-white">
                          {product.stock.toLocaleString("en-IN")}
                        </p>
                        {out && (
                          <p className="text-xs font-semibold text-danger">
                            Out of stock
                          </p>
                        )}
                        {low && (
                          <p className="text-xs font-semibold text-amber-400">
                            Low stock
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <ProductStatusBadge status={product.status} />
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <Link
                            href="/seller/products/new"
                            aria-label={`Edit ${product.name}`}
                            className="flex h-8 w-8 items-center justify-center rounded bg-navy-700 text-gray-400 shadow-neu-out transition-all hover:text-gold-400 hover:shadow-neu-in"
                          >
                            <FiEdit2 className="text-sm" />
                          </Link>
                          <button
                            type="button"
                            aria-label={`Delete ${product.name}`}
                            onClick={() => removeProduct(product.id)}
                            className="flex h-8 w-8 items-center justify-center rounded bg-navy-700 text-gray-400 shadow-neu-out transition-all hover:text-danger hover:shadow-neu-in"
                          >
                            <FiTrash2 className="text-sm" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
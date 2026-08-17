"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FiSearch, FiShoppingBag } from "react-icons/fi";
import { useCartStore } from "@/store/cart";
import ProductCard from "@/components/sections/ProductCard";
import { Skeleton } from "@/components/ui/skeleton";
import type { CatalogProduct } from "@/lib/types";

export default function SearchView() {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [results, setResults] = useState<CatalogProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const addItem = useCartStore((s) => s.addItem);

  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setResults([]);
      return;
    }
    setLoading(true);
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/products?status=live&q=${encodeURIComponent(q)}`, {
          signal: ctrl.signal,
        });
        const data = await res.json();
        if (res.ok) setResults(Array.isArray(data.products) ? data.products : []);
      } catch { /* aborted */ } finally {
        setLoading(false);
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [query]);

  const shown = useMemo(
    () => results.slice(0, 24),
    [results]
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="text-center">
        <span className="inline-flex items-center rounded-full border border-gold-500/40 bg-white/5 px-4 py-1.5 text-[10px] font-medium uppercase tracking-[0.3em] text-gray-300">
          Search
        </span>
        <h1 className="mt-4 font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Find your products
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Search the whole catalog for verified-seller products.
        </p>
      </div>

      <div className="relative mx-auto mt-8 max-w-xl">
        <FiSearch className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
        <input
          type="search"
          value={query}
          autoFocus
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, brand, SKU..."
          aria-label="Search products"
          className="w-full rounded rounded-card border border-white/10 bg-navy-800 pl-12 pr-4 py-3.5 text-sm text-white shadow-neu-out placeholder-gray-500 outline-none transition-colors focus:ring-2 focus:ring-gold-500/50"
        />
      </div>

      <div className="mt-8">
        {loading ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="overflow-hidden rounded-card bg-navy-800 shadow-neu-out">
                <Skeleton className="aspect-[3/4] rounded-none" />
                <div className="space-y-2.5 p-3.5">
                  <Skeleton className="h-3.5 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : query.trim() === "" ? (
          <p className="py-12 text-center text-sm text-gray-500">
            Type a few letters to start searching.
          </p>
        ) : shown.length === 0 ? (
          <div className="mx-auto max-w-md rounded-card border border-white/10 bg-navy-800/60 p-10 text-center shadow-neu-out">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-navy-700 shadow-neu-in">
              <FiShoppingBag className="text-2xl text-gold-400" />
            </div>
            <h2 className="mt-5 font-heading text-xl font-bold text-white">
              No products found
            </h2>
            <p className="mt-2 text-sm text-gray-400">
              We couldn&apos;t find anything for &ldquo;{query}&rdquo;. Try
              different keywords or browse categories instead.
            </p>
            <Link
              href="/category/electronics"
              className="mt-6 inline-block rounded bg-gold-500 px-6 py-3 text-sm font-semibold text-navy-950 shadow-neu-out transition-all hover:shadow-neu-in"
            >
              Browse Categories
            </Link>
          </div>
        ) : (
          <>
            <p className="text-sm text-gray-400">
              {shown.length} result{shown.length === 1 ? "" : "s"} for{" "}
              <span className="font-semibold text-white">&ldquo;{query}&rdquo;</span>
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
              {shown.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAdd={() =>
                    addItem({
                      productId: product.id,
                      name: product.name,
                      price: product.price,
                      image: product.image,
                      quantity: 1,
                    })
                  }
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
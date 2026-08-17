"use client";

import { useEffect, useMemo, useState } from "react";
import { FiFilter, FiX } from "react-icons/fi";
import { useCartStore } from "@/store/cart";
import ProductCard from "@/components/sections/ProductCard";
import type { CatalogCategory, CatalogProduct } from "@/lib/catalog";

type SortKey = "popularity" | "price-asc" | "price-desc" | "newest";

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "popularity", label: "Popularity" },
  { key: "price-asc", label: "Price: Low to High" },
  { key: "price-desc", label: "Price: High to Low" },
  { key: "newest", label: "Newest" },
];

const PAGE_SIZE = 8;

interface AppliedFilters {
  subcategories: string[];
  min: number;
  max: number;
}

export default function CategoryExplorer({
  category,
  products,
}: {
  category: CatalogCategory;
  products: CatalogProduct[];
}) {
  const maxPriceBound = useMemo(() => {
    const max = Math.max(...products.map((p) => p.price), 1000);
    return Math.ceil(max / 500) * 500;
  }, [products]);

  const [selected, setSelected] = useState<string[]>([]);
  const [min, setMin] = useState(0);
  const [max, setMax] = useState(maxPriceBound);
  const [applied, setApplied] = useState<AppliedFilters>({
    subcategories: [],
    min: 0,
    max: maxPriceBound,
  });
  const [sort, setSort] = useState<SortKey>("popularity");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [mobileOpen, setMobileOpen] = useState(false);
  const addItem = useCartStore((s) => s.addItem);

  useEffect(() => {
    setMax(maxPriceBound);
  }, [maxPriceBound]);

  const toggleSubcategory = (sub: string) => {
    setSelected((prev) =>
      prev.includes(sub) ? prev.filter((s) => s !== sub) : [...prev, sub]
    );
  };

  const applyFilters = () => {
    setApplied({ subcategories: selected, min, max });
    setVisible(PAGE_SIZE);
    setMobileOpen(false);
  };

  const clearFilters = () => {
    setSelected([]);
    setMin(0);
    setMax(maxPriceBound);
    setApplied({ subcategories: [], min: 0, max: maxPriceBound });
    setVisible(PAGE_SIZE);
    setMobileOpen(false);
  };

  const hasActiveFilters =
    applied.subcategories.length > 0 || applied.min > 0 || applied.max < maxPriceBound;

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (
        applied.subcategories.length &&
        !applied.subcategories.includes(p.subcategory)
      ) {
        return false;
      }
      if (p.price < applied.min || p.price > applied.max) return false;
      return true;
    });
  }, [products, applied]);

  const sorted = useMemo(() => {
    const arr = [...filtered];
    switch (sort) {
      case "popularity":
        arr.sort((a, b) => b.sold - a.sold);
        break;
      case "price-asc":
        arr.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        arr.sort((a, b) => b.price - a.price);
        break;
      case "newest":
        arr.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        break;
    }
    return arr;
  }, [filtered, sort]);

  const visibleProducts = sorted.slice(0, visible);

  const sidebar = (
    <div className="space-y-6">
      <div>
        <h3 className="mb-3 font-heading text-sm font-semibold uppercase tracking-wider text-gold-400">
          Subcategory
        </h3>
        <ul className="max-h-72 space-y-1 overflow-y-auto pr-1">
          {category.subcategories.map((sub) => {
            const checked = selected.includes(sub);
            return (
              <li key={sub}>
                <label className="flex cursor-pointer items-start gap-2 rounded-lg px-2 py-1.5 text-sm text-gray-300 transition-colors hover:bg-white/5 hover:text-white">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleSubcategory(sub)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-gold-500"
                  />
                  <span className="line-clamp-2">{sub}</span>
                </label>
              </li>
            );
          })}
        </ul>
      </div>

      <div>
        <h3 className="mb-3 font-heading text-sm font-semibold uppercase tracking-wider text-gold-400">
          Price Range
        </h3>
        <div className="space-y-4">
          <label className="block text-xs text-gray-300">
            Min: <span className="font-semibold text-gold-400">৳{min.toLocaleString("en-IN")}</span>
            <input
              type="range"
              min={0}
              max={maxPriceBound}
              step={100}
              value={min}
              onChange={(e) => setMin(Number(e.target.value))}
              className="mt-2 w-full accent-gold-500"
            />
          </label>
          <label className="block text-xs text-gray-300">
            Max: <span className="font-semibold text-gold-400">৳{max.toLocaleString("en-IN")}</span>
            <input
              type="range"
              min={0}
              max={maxPriceBound}
              step={100}
              value={max}
              onChange={(e) => setMax(Number(e.target.value))}
              className="mt-2 w-full accent-gold-500"
            />
          </label>
        </div>
      </div>

      <div className="space-y-2">
        <button
          type="button"
          onClick={applyFilters}
          className="w-full rounded-xl bg-gold-500 px-4 py-3 text-sm font-semibold text-navy-950 shadow-neu-out transition-all hover:shadow-neu-in"
        >
          Apply Filters
        </button>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="w-full rounded-xl bg-navy-800 px-4 py-2.5 text-sm font-medium text-gray-300 shadow-neu-out transition-all hover:text-gold-400 hover:shadow-neu-in"
          >
            Clear All
          </button>
        )}
      </div>
    </div>
  );

  return (
    <section className="py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="lg:grid lg:grid-cols-[250px_1fr] lg:gap-8">
          <aside className="hidden lg:block">
            <div className="sticky top-24 rounded-card bg-navy-900 p-5 shadow-neu-in">
              {sidebar}
            </div>
          </aside>

          <div className="mt-5 lg:mt-0">
            <div className="mb-5 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen((o) => !o)}
                className="inline-flex items-center gap-2 rounded-xl bg-navy-800 px-4 py-2.5 text-sm font-medium text-gray-300 shadow-neu-out transition-all hover:text-gold-400 hover:shadow-neu-in lg:hidden"
              >
                <FiFilter />
                Filters
                {hasActiveFilters && (
                  <span className="rounded-full bg-gold-500 px-1.5 py-0.5 text-[10px] font-bold text-navy-950">
                    {applied.subcategories.length}
                  </span>
                )}
              </button>
              <p className="text-sm text-gray-300">
                <span className="font-semibold text-white">{sorted.length}</span>{" "}
                products
              </p>
            </div>

            {mobileOpen && (
              <div className="relative mb-5 rounded-card bg-navy-900 p-5 shadow-neu-in lg:hidden">
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close filters"
                  className="absolute right-4 top-4 text-gray-400 transition-colors hover:text-gold-400"
                >
                  <FiX />
                </button>
                {sidebar}
              </div>
            )}

            <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <label className="inline-flex items-center gap-2 text-sm text-gray-300">
                <span className="hidden sm:inline">Sort by</span>
                <select
                  value={sort}
                  onChange={(e) => {
                    setSort(e.target.value as SortKey);
                    setVisible(PAGE_SIZE);
                  }}
                  className="rounded-xl border border-white/10 bg-navy-950 px-3 py-2.5 text-sm text-white shadow-neu-in focus:border-gold-500/40 focus:outline-none"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.key} value={opt.key}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {visibleProducts.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
                {visibleProducts.map((product) => (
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
            ) : (
              <div className="rounded-card bg-navy-900 p-10 text-center shadow-neu-in">
                <p className="font-heading text-lg font-semibold text-white">
                  No products found
                </p>
                <p className="mt-2 text-sm text-gray-300">
                  Try adjusting your filters or clearing them.
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-5 rounded-xl bg-gold-500 px-4 py-2.5 text-sm font-semibold text-navy-950 shadow-neu-out transition-all hover:shadow-neu-in"
                >
                  Clear Filters
                </button>
              </div>
            )}

            {visible < sorted.length && (
              <div className="mt-8 text-center">
                <button
                  type="button"
                  onClick={() => setVisible((v) => v + PAGE_SIZE)}
                  className="inline-flex items-center gap-2 rounded-xl border border-gold-500/40 bg-navy-900 px-6 py-3 text-sm font-semibold text-gold-400 shadow-neu-out transition-all hover:bg-navy-800 hover:shadow-neu-in"
                >
                  Load More
                  <span className="text-xs text-gray-400">
                    ({sorted.length - visible} remaining)
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
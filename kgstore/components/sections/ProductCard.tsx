"use client";

import Link from "next/link";
import Image from "next/image";
import { FiShoppingCart } from "react-icons/fi";
import type { CatalogProduct } from "@/lib/catalog";

export default function ProductCard({
  product,
  onAdd,
}: {
  product: CatalogProduct;
  onAdd?: () => void;
}) {
  const discount = product.compareAtPrice
    ? Math.round(
        ((product.compareAtPrice - product.price) / product.compareAtPrice) * 100
      )
    : 0;

  return (
    <Link
      href={`/product/${product.id}`}
      className="group relative block overflow-hidden rounded-card bg-navy-800 shadow-neu-out transition-all duration-300 hover:-translate-y-1 hover:shadow-neu-in"
    >
      <div className="relative aspect-[3/4] overflow-hidden">
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {discount > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-danger px-2 py-1 text-[10px] font-bold text-white shadow-neu-out">
            -{discount}%
          </span>
        )}
      </div>
      <div className="p-3.5">
        <p className="line-clamp-1 text-sm font-medium text-white">
          {product.name}
        </p>
        <div className="mt-1 flex flex-wrap items-baseline gap-x-2">
          <span className="text-sm font-bold text-gold-400">
            ৳{product.price.toLocaleString("en-IN")}
          </span>
          {product.compareAtPrice && (
            <span className="text-xs text-gray-500 line-through">
              ৳{product.compareAtPrice.toLocaleString("en-IN")}
            </span>
          )}
        </div>
        <p className="mt-1 flex items-center gap-1 text-xs text-gray-400">
          <span className="text-gold-400">★ {product.rating}</span>
          <span>·</span>
          <span>{product.sold} sold</span>
        </p>
      </div>
      {onAdd && (
        <button
          type="button"
          aria-label={`Add ${product.name} to cart`}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onAdd();
          }}
          className="absolute right-3 top-3 flex h-9 w-9 scale-90 items-center justify-center rounded-full bg-gold-500 text-navy-950 opacity-0 shadow-neu-out transition-all duration-300 hover:bg-navy-800 hover:text-gold-400 focus:opacity-100 group-hover:scale-100 group-hover:opacity-100"
        >
          <FiShoppingCart className="text-base" />
        </button>
      )}
    </Link>
  );
}
"use client";

import { useMemo, useState } from "react";
import type { MouseEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  FiCheck,
  FiCreditCard,
  FiMinus,
  FiPlus,
  FiRefreshCw,
  FiShoppingBag,
  FiShoppingCart,
  FiTruck,
} from "react-icons/fi";
import { useCartStore } from "@/store/cart";
import ProductCard from "@/components/sections/ProductCard";
import type { CatalogProduct } from "@/lib/catalog";

type ProductTab = "description" | "specifications" | "reviews";

const PALETTE = [
  { hex: "#D4AF37", label: "Gold" },
  { hex: "#E74C3C", label: "Crimson" },
  { hex: "#2ECC71", label: "Emerald" },
  { hex: "#3E6DF0", label: "Royal Blue" },
  { hex: "#E84393", label: "Rose" },
];

const PLACEHOLDER_REVIEWS = [
  { name: "Rahim Uddin", rating: 5, date: "12 Aug 2026", helpful: 24, text: "Exactly as described. Fast delivery and the packaging was top-notch. Highly recommended store!" },
  { name: "Nusrat Jahan", rating: 4, date: "03 Aug 2026", helpful: 11, text: "Great quality for the price. Took an extra day to arrive but customer service was responsive." },
  { name: "Tanvir Ahmed", rating: 5, date: "27 Jul 2026", helpful: 8, text: "Bought as a gift and they loved it. Verified seller, genuine product. Will buy again." },
  { name: "Faria Islam", rating: 4, date: "18 Jul 2026", helpful: 5, text: "Solid purchase overall. A few minor scuffs on the box, but the product itself is perfect." },
];

export default function ProductDetail({
  product,
  categorySlug,
  related,
}: {
  product: CatalogProduct;
  categorySlug: string;
  related: CatalogProduct[];
}) {
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);

  const gallery = useMemo(() => {
    const images = [product.image, ...related.slice(0, 4).map((p) => p.image)];
    return images.length >= 3 ? images : [product.image];
  }, [product.image, related]);

  const [activeImage, setActiveImage] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const [swatch, setSwatch] = useState(0);
  const [size, setSize] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [tab, setTab] = useState<ProductTab>("description");

  const hasSizes = categorySlug === "fashion" || categorySlug === "sports";
  const sizes = hasSizes ? ["S", "M", "L", "XL"] : [];
  const colors = PALETTE.slice(0, 3);

  const discount = product.compareAtPrice
    ? Math.round(
        ((product.compareAtPrice - product.price) / product.compareAtPrice) * 100
      )
    : 0;

  const handleZoom = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setOrigin({ x, y });
  };

  const handleAddToCart = () => {
    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity,
      size: size ?? undefined,
      color: hasSizes && size ? undefined : colors[swatch]?.label,
    });
  };

  const handleBuyNow = () => {
    handleAddToCart();
    router.push("/cart");
  };

  const specs = [
    { label: "Brand", value: "KG Select" },
    { label: "SKU", value: product.id.toUpperCase() },
    { label: "Category", value: categorySlug.replace("-", " ") },
    { label: "Subcategory", value: product.subcategory },
    { label: "Warranty", value: "6 months replacement" },
    { label: "Condition", value: "New" },
    { label: "Country of Origin", value: "Bangladesh" },
    {
      label: "Shipping",
      value: `Ships within 24 hours (${product.sold}+ sold)`,
    },
  ];

  return (
    <div className="py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs text-gray-400"
        >
          <Link href="/" className="transition-colors hover:text-gold-400">
            Home
          </Link>
          <span className="text-gray-600">/</span>
          <Link
            href={`/category/${categorySlug}`}
            className="transition-colors hover:text-gold-400"
          >
            {categorySlug}
          </Link>
          <span className="text-gray-600">/</span>
          <span className="font-medium text-gray-300">{product.name}</span>
        </nav>

        <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-12">
          <div>
            <div
              className="group relative aspect-[4/5] overflow-hidden rounded-card border border-white/10 bg-navy-800 shadow-neu-out"
              onMouseEnter={() => setZoom(true)}
              onMouseLeave={() => setZoom(false)}
              onMouseMove={handleZoom}
            >
              <Image
                src={gallery[activeImage]}
                alt={product.name}
                fill
                priority
                sizes="(min-width: 1024px) 50vw, 92vw"
                className="object-cover transition-transform duration-200 will-change-transform"
                style={{
                  transformOrigin: `${origin.x}% ${origin.y}%`,
                  transform: zoom ? "scale(1.8)" : "scale(1)",
                }}
              />
            </div>
            <div
              className="mt-3 grid grid-cols-4 gap-2"
              onMouseLeave={() => setZoom(false)}
            >
              {gallery.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  onClick={() => {
                    setActiveImage(index);
                    setZoom(false);
                  }}
                  aria-label={`Show image ${index + 1}`}
                  className={`relative aspect-[3/4] overflow-hidden rounded-xl border bg-navy-800 transition-all ${
                    index === activeImage
                      ? "border-gold-500 shadow-neu-out"
                      : "border-white/10 opacity-60 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={image}
                    alt={`${product.name} thumbnail ${index + 1}`}
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <h1 className="font-heading text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {product.name}
            </h1>

            <div className="mt-3 flex items-center gap-3 text-sm">
              <span className="flex items-center gap-1 text-gold-400">
                ★ {product.rating}
              </span>
              <span className="text-gray-400">
                {(product.sold + 118).toLocaleString("en-IN")} reviews
              </span>
              <Link
                href="#reviews"
                className="text-xs text-gray-400 underline-offset-2 hover:text-gold-400 hover:underline"
                onClick={() => setTab("reviews")}
              >
                View reviews
              </Link>
            </div>

            <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-heading text-3xl font-bold text-gold-400">
                ৳{product.price.toLocaleString("en-IN")}
              </span>
              {product.compareAtPrice && (
                <>
                  <span className="text-base text-gray-500 line-through">
                    ৳{product.compareAtPrice.toLocaleString("en-IN")}
                  </span>
                  <span className="rounded-full bg-danger/15 px-2.5 py-1 text-xs font-bold text-danger">
                    Save {discount}%
                  </span>
                </>
              )}
            </div>

            <div className="mt-6">
              <p className="mb-2 text-xs font-medium uppercase tracking-wider text-gray-400">
                Color: <span className="text-gold-400">{colors[swatch]?.label}</span>
              </p>
              <div className="flex gap-2">
                {colors.map((c, i) => (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() => setSwatch(i)}
                    aria-label={c.label}
                    className="relative h-9 w-9 rounded-full border border-white/10 shadow-neu-out transition-transform hover:scale-105"
                    style={{ backgroundColor: c.hex }}
                  >
                    {swatch === i && (
                      <span className="absolute inset-0 flex items-center justify-center rounded-full border-2 border-gold-500 text-navy-950">
                        <FiCheck className="h-4 w-4" />
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {sizes.length > 0 && (
              <div className="mt-6">
                <p className="mb-2 text-xs font-medium uppercase tracking-wider text-gray-400">
                  Size:{" "}
                  <span className="text-gold-400">{size ?? "Select a size"}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {sizes.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSize(s)}
                      className={`min-w-12 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                        size === s
                          ? "bg-gold-500 text-navy-950 shadow-neu-out"
                          : "bg-navy-800 text-gray-300 shadow-neu-out hover:text-gold-400"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                {sizes.length > 0 && size === null && (
                  <p className="mt-1.5 text-xs text-gray-500">
                    Please select a size to proceed.
                  </p>
                )}
              </div>
            )}

            <div className="mt-6 flex items-center gap-4">
              <div className="flex items-center rounded-xl bg-navy-800 shadow-neu-in">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="flex h-11 w-11 items-center justify-center text-gray-300 transition-colors hover:text-gold-400"
                >
                  <FiMinus />
                </button>
                <span className="w-12 text-center text-sm font-semibold text-white">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="flex h-11 w-11 items-center justify-center text-gray-300 transition-colors hover:text-gold-400"
                >
                  <FiPlus />
                </button>
              </div>
              <div className="flex flex-1 flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gold-500 px-5 py-3 text-sm font-semibold text-navy-950 shadow-neu-out transition-all hover:shadow-neu-in"
                >
                  <FiShoppingCart />
                  Add to Cart
                </button>
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-gold-500/50 px-5 py-3 text-sm font-semibold text-gold-400 shadow-neu-out transition-all hover:bg-gold-500 hover:text-navy-950 hover:shadow-neu-in"
                >
                  Buy Now
                </button>
              </div>
            </div>

            <div className="mt-8 space-y-3 rounded-card bg-navy-900 p-5 shadow-neu-in">
              <div className="flex items-center gap-3 text-sm">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-navy-800 text-gold-400 shadow-neu-out">
                  <FiShoppingBag />
                </span>
                <div className="flex flex-1 items-center justify-between gap-3">
                  <div>
                    <p className="font-medium text-white">KG{" "}{categoryLabel(categorySlug)} Store</p>
                    <p className="text-xs text-gray-400">Verified Seller · 4.8 avg rating</p>
                  </div>
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-success/15 text-success">
                    <FiCheck className="h-3 w-3" />
                  </span>
                </div>
              </div>
              <Link
                href={`/seller/${categorySlug}-store`}
                className="flex items-center justify-center gap-2 rounded-xl bg-navy-800 px-4 py-2.5 text-sm font-medium text-gray-300 shadow-neu-out transition-all hover:text-gold-400 hover:shadow-neu-in"
              >
                <FiCheck className="hidden" />
                Visit Store
              </Link>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
              <div className="rounded-card bg-navy-900 p-4 shadow-neu-in">
                <FiTruck className="text-xl text-gold-400" />
                <p className="mt-2 text-xs text-gray-300">Estimated delivery</p>
                <p className="font-medium text-white">2–4 days</p>
              </div>
              <div className="rounded-card bg-navy-900 p-4 shadow-neu-in">
                <FiCreditCard className="text-xl text-gold-400" />
                <p className="mt-2 text-xs text-gray-300">Payment</p>
                <p className="font-medium text-white">Cash on Delivery</p>
              </div>
              <div className="rounded-card bg-navy-900 p-4 shadow-neu-in">
                <FiRefreshCw className="text-xl text-gold-400" />
                <p className="mt-2 text-xs text-gray-300">Returns</p>
                <p className="font-medium text-white">7-day easy return</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12">
          <div className="flex gap-2 overflow-x-auto rounded-card bg-navy-900 p-1.5 shadow-neu-in lg:inline-flex">
            {(
              [
                { key: "description", label: "Description" },
                { key: "specifications", label: "Specifications" },
                { key: "reviews", label: "Reviews" },
              ] as { key: ProductTab; label: string }[]
            ).map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`shrink-0 rounded-xl px-5 py-2.5 text-sm font-medium transition-all ${
                  tab === t.key
                    ? "bg-navy-800 text-gold-400 shadow-neu-out"
                    : "text-gray-300 hover:text-gold-400"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="mt-6 rounded-card bg-navy-900 p-6 shadow-neu-in sm:p-8">
            {tab === "description" && (
              <div className="space-y-4 text-sm leading-relaxed text-gray-300">
                <p>
                  {product.name} from the {categoryLabel(categorySlug)} collection.
                  Carefully sourced from verified sellers, this piece blends premium
                  build quality with everyday practicality — designed to last and
                  built to perform.
                </p>
                <p>
                  Every product on KGSTORE goes through seller verification, so you
                  can shop with confidence. Delivered nationwide via Pathao,
                  Steadfast and RedX, with cash on delivery available across
                  Bangladesh.
                </p>
                <ul className="list-inside list-disc space-y-1 text-gray-300">
                  <li>Genuine product from a verified seller</li>
                  <li>2–4 day nationwide delivery</li>
                  <li>Cash on delivery available</li>
                  <li>7-day easy return policy</li>
                </ul>
              </div>
            )}

            {tab === "specifications" && (
              <div className="overflow-hidden rounded-xl border border-white/10">
                <table className="w-full text-sm">
                  <tbody>
                    {specs.map((row, i) => (
                      <tr
                        key={row.label}
                        className={i % 2 === 0 ? "bg-navy-950/40" : ""}
                      >
                        <th className="w-2/5 whitespace-nowrap px-4 py-3 text-left font-medium text-gray-400">
                          {row.label}
                        </th>
                        <td className="px-4 py-3 text-white">{row.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === "reviews" && (
              <div id="reviews" className="scroll-mt-28">
                <div className="flex items-center gap-4">
                  <span className="font-heading text-4xl font-bold text-gold-400">
                    {product.rating}
                  </span>
                  <div>
                    <span className="flex items-center gap-0.5 text-sm text-gold-400">
                      {"★★★★★".slice(0, Math.round(product.rating))}
                      {"☆".repeat(5 - Math.round(product.rating))}
                    </span>
                    <p className="mt-1 text-xs text-gray-400">
                      Based on {(product.sold + 118).toLocaleString("en-IN")} reviews
                    </p>
                  </div>
                </div>
                <ul className="mt-6 space-y-4">
                  {PLACEHOLDER_REVIEWS.map((review) => (
                    <li
                      key={review.name}
                      className="rounded-card bg-navy-950/50 p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-medium text-white">
                          {review.name}
                        </p>
                        <span className="text-xs text-gray-400">{review.date}</span>
                      </div>
                      <p className="mt-1 flex items-center gap-1 text-xs">
                        <span className="text-gold-400">
                          {"★".repeat(review.rating)}
                        </span>
                        <span className="text-gray-500">
                          {"★".repeat(5 - review.rating)}
                        </span>
                        <span className="ml-2 text-xs text-gray-500">
                          {review.helpful} found this helpful
                        </span>
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-gray-300">
                        {review.text}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {related.length > 0 && (
          <div className="mt-16">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h2 className="font-heading text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  You May Also Like
                </h2>
                <span className="mt-2 block h-1 w-16 rounded-full bg-gradient-to-r from-gold-400 to-gold-500" />
              </div>
              <Link
                href={`/category/${categorySlug}`}
                className="shrink-0 text-sm font-medium text-gold-400 transition-colors hover:underline"
              >
                View all
              </Link>
            </div>
            <div className="mt-6 flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory md:grid md:grid-cols-3 md:overflow-visible md:gap-4 md:snap-none xl:grid-cols-6">
              {related.map((item) => (
                <div
                  key={item.id}
                  className="w-40 shrink-0 snap-start md:w-auto"
                >
                  <ProductCard
                    product={item}
                    onAdd={() =>
                      addItem({
                        productId: item.id,
                        name: item.name,
                        price: item.price,
                        image: item.image,
                        quantity: 1,
                      })
                    }
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function categoryLabel(slug: string) {
  return slug.replace(/-/g, " ")
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}
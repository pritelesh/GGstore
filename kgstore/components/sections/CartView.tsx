"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { FiMinus, FiPlus, FiShoppingBag, FiTrash2 } from "react-icons/fi";
import { useCartStore } from "@/store/cart";
import { deliveryFeeFor, formatBDT } from "@/lib/orders";

export default function CartView() {
  const router = useRouter();
  const { items, updateQuantity, removeItem } = useCartStore();

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const deliveryFee = deliveryFeeFor(subtotal);
  const total = subtotal + deliveryFee;

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <HeaderBlock />
        <div className="mx-auto mt-10 max-w-md rounded-card border border-white/10 bg-navy-800/60 p-10 text-center shadow-neu-out">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-navy-700 shadow-neu-in">
            <FiShoppingBag className="text-2xl text-gold-400" />
          </div>
          <h2 className="mt-5 font-heading text-xl font-bold text-white">
            Your cart is empty
          </h2>
          <p className="mt-2 text-sm text-gray-400">
            Looks like you haven&apos;t added anything yet. Explore our
            categories and find something you love.
          </p>
          <Link
            href="/category/fashion"
            className="mt-6 inline-block rounded bg-gold-500 px-6 py-3 text-sm font-semibold text-navy-950 shadow-neu-out transition-all hover:shadow-neu-in"
          >
            Start Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <HeaderBlock />

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          {items.map((item) => (
            <div
              key={`${item.productId}-${item.size}-${item.color}`}
              className="flex gap-4 rounded-card border border-white/10 bg-navy-800 p-4 shadow-neu-out sm:gap-5 sm:p-5"
            >
              <Link
                href={`/product/${item.productId}`}
                className="relative block h-24 w-20 shrink-0 overflow-hidden rounded-card bg-navy-700 sm:h-28 sm:w-24"
              >
                {item.image && (
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                )}
              </Link>

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      href={`/product/${item.productId}`}
                      className="line-clamp-1 text-sm font-medium text-white transition-colors hover:text-gold-400"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-1 text-xs text-gray-400">
                      {[item.color, item.size].filter(Boolean).join(" / ") ||
                        "Default"}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-gold-400">
                      {formatBDT(item.price)}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Remove ${item.name} from cart`}
                    onClick={() => removeItem(item.productId)}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded bg-navy-700 text-gray-400 shadow-neu-out transition-all hover:text-danger hover:shadow-neu-in"
                  >
                    <FiTrash2 className="text-base" />
                  </button>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center rounded bg-navy-700 shadow-neu-in">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() =>
                        updateQuantity(item.productId, item.quantity - 1)
                      }
                      className="flex h-9 w-9 items-center justify-center text-gray-300 transition-colors hover:text-gold-400"
                    >
                      <FiMinus className="text-sm" />
                    </button>
                    <span className="w-10 text-center text-sm font-semibold text-white">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() =>
                        updateQuantity(item.productId, item.quantity + 1)
                      }
                      className="flex h-9 w-9 items-center justify-center text-gray-300 transition-colors hover:text-gold-400"
                    >
                      <FiPlus className="text-sm" />
                    </button>
                  </div>
                  <p className="text-sm font-bold text-white">
                    {formatBDT(item.price * item.quantity)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <aside className="rounded-card border border-white/10 bg-navy-800 p-6 shadow-neu-out lg:sticky lg:top-28">
          <h2 className="font-heading text-lg font-bold text-white">
            Order Summary
          </h2>
          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-gray-400">
                Subtotal ({items.length}{" "}
                {items.length === 1 ? "item" : "items"})
              </dt>
              <dd className="font-medium text-white">{formatBDT(subtotal)}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-gray-400">Delivery fee</dt>
              <dd className="font-medium text-white">
                {deliveryFee === 0 ? (
                  <span className="text-success">Free</span>
                ) : (
                  formatBDT(deliveryFee)
                )}
              </dd>
            </div>
            <div className="my-3 border-t border-white/10" />
            <div className="flex items-center justify-between">
              <dt className="text-base font-semibold text-white">Total</dt>
              <dd className="font-heading text-xl font-bold text-gold-400">
                {formatBDT(total)}
              </dd>
            </div>
          </dl>
          <button
            type="button"
            onClick={() => router.push("/checkout")}
            className="mt-6 w-full rounded bg-gold-500 px-6 py-3.5 text-sm font-semibold text-navy-950 shadow-neu-out transition-all hover:shadow-neu-in"
          >
            Proceed to Checkout
          </button>
          <p className="mt-3 text-center text-xs text-gray-500">
            Free delivery on orders {formatBDT(3000)}+. Exact fee calculated at
            checkout.
          </p>
        </aside>
      </div>
    </div>
  );
}

function HeaderBlock() {
  return (
    <div className="text-center">
      <span className="inline-flex items-center rounded-full border border-gold-500/40 bg-white/5 px-4 py-1.5 text-[10px] font-medium uppercase tracking-[0.3em] text-gray-300">
        Shopping Cart
      </span>
      <h1 className="mt-4 font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
        Your Cart
      </h1>
    </div>
  );
}
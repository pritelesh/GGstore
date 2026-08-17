"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { FiAlertCircle, FiCheck, FiShoppingBag } from "react-icons/fi";
import { useCartStore } from "@/store/cart";
import {
  AREAS,
  CITIES,
  PAYMENT_METHODS,
  type PaymentMethod,
  deliveryFeeFor,
  formatBDT,
} from "@/lib/orders";

const PHONE_RE = /^01[3-9]\d{8}$/;

export default function CheckoutView() {
  const router = useRouter();
  const { items } = useCartStore();
  const clearCart = useCartStore((s) => s.clear);
  const [orderError, setOrderError] = useState("");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Dhaka");
  const [area, setArea] = useState("Dhanmondi");
  const [payment, setPayment] = useState<PaymentMethod>("cod");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [placing, setPlacing] = useState(false);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );
  const deliveryFee = deliveryFeeFor(subtotal, city);
  const total = subtotal + deliveryFee;

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="mx-auto max-w-md rounded-card border border-white/10 bg-navy-800/60 p-10 text-center shadow-neu-out">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-navy-700 shadow-neu-in">
            <FiShoppingBag className="text-2xl text-gold-400" />
          </div>
          <h1 className="mt-5 font-heading text-2xl font-bold text-white">
            Nothing to check out
          </h1>
          <p className="mt-2 text-sm text-gray-400">
            Your cart is empty. Add some products first, then come back to
            place your order.
          </p>
          <Link
            href="/cart"
            className="mt-6 inline-block rounded bg-gold-500 px-6 py-3 text-sm font-semibold text-navy-950 shadow-neu-out transition-all hover:shadow-neu-in"
          >
            Back to Cart
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = async () => {
    const nextErrors: Record<string, string> = {};
    if (!name.trim()) nextErrors.name = "Full name is required.";
    if (!PHONE_RE.test(phone.trim()))
      nextErrors.phone = "Enter a valid phone, e.g. 01712345678.";
    if (!address.trim()) nextErrors.address = "Delivery address is required.";
    if (!city) nextErrors.city = "Select a city.";
    if (!area) nextErrors.area = "Select an area.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setPlacing(true);
    setOrderError("");
    try {
      const payload = {
        customer: {
          name: name.trim(),
          phone: phone.trim(),
          address: address.trim(),
          city,
          area,
        },
        items: items.map((item) => ({
          productId: item.productId,
          name: item.name,
          image: item.image,
          price: item.price,
          quantity: item.quantity,
          size: item.size,
          color: item.color,
        })),
        paymentMethod: payment,
        deliveryFee,
      };

      const endpoint = payment === "cod" ? "/api/orders" : "/api/payments";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data?.order) {
        setOrderError(data?.message ?? "Could not place your order. Please try again.");
        return;
      }
      clearCart();
      if (payment === "cod") {
        router.push(`/checkout/success?orderId=${data.order.id}`);
      } else if (data.redirectUrl) {
        window.location.assign(data.redirectUrl);
      } else {
        setOrderError("Payment provider did not return a redirect URL. Please try again.");
      }
    } catch {
      setOrderError("Network error. Please try again.");
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="text-center">
        <span className="inline-flex items-center rounded-full border border-gold-500/40 bg-white/5 px-4 py-1.5 text-[10px] font-medium uppercase tracking-[0.3em] text-gray-300">
          Secure Checkout
        </span>
        <h1 className="mt-4 font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Checkout
        </h1>
      </div>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_400px]">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit();
          }}
          className="space-y-8"
          noValidate
        >
          {orderError && (
            <div className="flex items-start gap-2 rounded-card border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger" role="alert">
              <FiAlertCircle className="mt-0.5 shrink-0" />
              <span>{orderError}</span>
            </div>
          )}
          <section className="rounded-card border border-white/10 bg-navy-800 p-6 shadow-neu-out">
            <h2 className="font-heading text-lg font-bold text-white">
              Delivery Address
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Full name" error={errors.name}>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Rakib Hasan"
                  autoComplete="name"
                  className={inputClass(!!errors.name)}
                />
              </Field>
              <Field label="Phone number" error={errors.phone}>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="017xxxxxxxx"
                  autoComplete="tel"
                  className={inputClass(!!errors.phone)}
                />
              </Field>
            </div>

            <div className="mt-4">
              <Field label="Full address" error={errors.address}>
                <textarea
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House, road, block, area details..."
                  rows={3}
                  autoComplete="street-address"
                  className={`${inputClass(!!errors.address)} resize-none`}
                />
              </Field>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="City" error={errors.city}>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className={inputClass(!!errors.city)}
                >
                  {CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Area / Thana" error={errors.area}>
                <select
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className={inputClass(!!errors.area)}
                >
                  {AREAS.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          </section>

          <section>
            <h2 className="font-heading text-lg font-bold text-white">
              Payment Method
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {(Object.keys(PAYMENT_METHODS) as PaymentMethod[]).map(
                (method) => {
                  const active = payment === method;
                  const meta = PAYMENT_METHODS[method];
                  return (
                    <label
                      key={method}
                      className={`cursor-pointer rounded-card border p-4 transition-all ${
                        active
                          ? "border-gold-500 bg-white/5 shadow-neu-in"
                          : "border-white/10 bg-navy-800 shadow-neu-out hover:border-white/25"
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        value={method}
                        checked={active}
                        onChange={() => setPayment(method)}
                        className="sr-only"
                      />
                      <span className="flex items-center justify-between">
                        <span
                          className={`rounded px-2.5 py-1 text-xs font-bold tracking-wide ${meta.chipClass}`}
                        >
                          {meta.chip}
                        </span>
                        <span
                          className={`flex h-5 w-5 items-center justify-center rounded-full border-2 transition-colors ${
                            active
                              ? "border-gold-500"
                              : "border-white/20"
                          }`}
                        >
                          {active && (
                            <span className="flex h-2.5 w-2.5 items-center justify-center rounded-full bg-gold-500">
                              <FiCheck className="text-[8px] text-navy-950" />
                            </span>
                          )}
                        </span>
                      </span>
                      <p className="mt-3 text-sm font-semibold text-white">
                        {meta.label}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-gray-400">
                        {meta.description}
                      </p>
                    </label>
                  );
                }
              )}
            </div>
            {payment !== "cod" && (
              <p className="mt-3 text-xs text-gray-500">
                You&apos;ll be redirected to {PAYMENT_METHODS[payment].label}{" "}
                to complete the payment securely. Your order is confirmed once
                the payment is verified.
              </p>
            )}
          </section>

          <button
            type="submit"
            disabled={placing}
            className="w-full rounded bg-gold-500 px-6 py-4 text-base font-semibold text-navy-950 shadow-neu-out transition-all hover:shadow-neu-in disabled:cursor-not-allowed disabled:opacity-60 sm:max-w-md"
          >
            {placing ? "Placing order..." : "Place Order"}
          </button>
        </form>

        <aside className="rounded-card border border-white/10 bg-navy-800 p-6 shadow-neu-out lg:sticky lg:top-28">
          <h2 className="font-heading text-lg font-bold text-white">
            Order Summary
          </h2>

          <ul className="mt-4 space-y-3">
            {items.map((item) => (
              <li key={`${item.productId}-${item.size}-${item.color}`} className="flex items-center gap-3">
                <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded bg-navy-700">
                  {item.image && (
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 text-xs font-medium text-white">
                    {item.name}
                  </p>
                  <p className="text-[11px] text-gray-500">
                    {[item.color, item.size].filter(Boolean).join(" / ") ||
                      "Default"}{" "}
                    · {item.quantity} × {formatBDT(item.price)}
                  </p>
                </div>
                <p className="text-sm font-semibold text-white">
                  {formatBDT(item.price * item.quantity)}
                </p>
              </li>
            ))}
          </ul>

          <dl className="mt-5 space-y-3 border-t border-white/10 pt-5 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-gray-400">Subtotal</dt>
              <dd className="font-medium text-white">{formatBDT(subtotal)}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-gray-400">
                Delivery fee{" "}
                <span className="text-[11px] text-gray-600">
                  ({city === "Dhaka" ? "Inside Dhaka" : "Outside Dhaka"})
                </span>
              </dt>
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
              <dd className="font-heading text-2xl font-bold text-gold-400">
                {formatBDT(total)}
              </dd>
            </div>
          </dl>
          <p className="mt-4 rounded bg-navy-700/70 px-3 py-2.5 text-[11px] leading-relaxed text-gray-400 shadow-neu-in">
            Free delivery on orders {formatBDT(3000)}+. Tax included. Payment
            options and returns are covered in our terms.
          </p>
        </aside>
      </div>
    </div>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-gray-400">
        {label}
      </span>
      {children}
      {error && <span className="mt-1 block text-xs text-danger">{error}</span>}
    </label>
  );
}

function inputClass(hasError: boolean) {
  return `w-full rounded bg-navy-900 px-4 py-3 text-sm text-white placeholder-gray-500 shadow-neu-in outline-none transition-colors focus:ring-2 ${
    hasError
      ? "ring-2 ring-danger/70 focus:ring-danger"
      : "focus:ring-gold-500/50"
  }`;
}
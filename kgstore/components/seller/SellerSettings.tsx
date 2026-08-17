"use client";

import { useState } from "react";
import { FiCheck, FiSave } from "react-icons/fi";

export default function SellerSettings() {
  const [storeName, setStoreName] = useState("NovaTrend");
  const [tagline, setTagline] = useState("Premium lifestyle products");
  const [phone, setPhone] = useState("01712345678");
  const [address, setAddress] = useState("House 24, Road 7, Dhanmondi, Dhaka");
  const [description, setDescription] = useState(
    "NovaTrend curates quality fashion, electronics and lifestyle products for the modern shopper."
  );
  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSave = () => {
    const next: Record<string, string> = {};
    if (!storeName.trim()) next.storeName = "Store name is required.";
    if (!phone.trim() || !/^01\d{9}$/.test(phone.trim()))
      next.phone = "Enter a valid phone, e.g. 01712345678.";
    if (!address.trim()) next.address = "Store address is required.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    setSaved(true);
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400">
            Store Settings
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-white sm:text-3xl">
            your Store
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            These details appear on your public storefront.
          </p>
        </div>
      </div>

      <div className="mt-6 max-w-2xl space-y-6">
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-gray-400">
            Store name
          </span>
          <input
            type="text"
            value={storeName}
            onChange={(e) => setStoreName(e.target.value)}
            className={settingsInput(!!errors.storeName)}
          />
          {errors.storeName && (
            <span className="mt-1 block text-xs text-danger">{errors.storeName}</span>
          )}
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-gray-400">
            Tagline
          </span>
          <input
            type="text"
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            className={settingsInput(false)}
          />
        </label>

        <div className="grid gap-6 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-gray-400">
              Phone
            </span>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={settingsInput(!!errors.phone)}
            />
            {errors.phone && (
              <span className="mt-1 block text-xs text-danger">{errors.phone}</span>
            )}
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-gray-400">
              Address
            </span>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className={settingsInput(!!errors.address)}
            />
            {errors.address && (
              <span className="mt-1 block text-xs text-danger">{errors.address}</span>
            )}
          </label>
        </div>

        <label className="block">
          <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-gray-400">
            Store description
          </span>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            className={`${settingsInput(false)} resize-none`}
          />
        </label>

        {saved && (
          <p className="flex items-center gap-2 rounded bg-success/10 px-4 py-3 text-sm font-medium text-success">
            <FiCheck className="text-base" />
            Settings saved successfully.
          </p>
        )}

        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center gap-2 rounded bg-gold-500 px-8 py-3 text-sm font-semibold text-navy-950 shadow-neu-out transition-all hover:shadow-neu-in"
        >
          <FiSave className="text-base" />
          Save Settings
        </button>
      </div>
    </div>
  );
}

function settingsInput(hasError: boolean) {
  return `w-full rounded bg-navy-800 px-4 py-3 text-sm text-white placeholder-gray-500 shadow-neu-in outline-none transition-colors focus:ring-2 focus:ring-gold-500/50 ${
    hasError ? "ring-2 ring-danger/70" : ""
  }`;
}
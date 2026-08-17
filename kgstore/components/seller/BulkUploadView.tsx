"use client";

import { useState } from "react";
import Link from "next/link";
import { FiCheckCircle, FiPlus, FiTrash2, FiUpload } from "react-icons/fi";
import { useSellerStore } from "@/store/seller";
import { CATALOG_CATEGORIES } from "@/lib/catalog";

interface BulkRow {
  name: string;
  price: string;
  stock: string;
  category: string;
  image: string;
}

const BLANK_ROW: BulkRow = {
  name: "",
  price: "",
  stock: "",
  category: CATALOG_CATEGORIES[0].name,
  image: "",
};

const URL_OR_PATH_RE = /^(\/|https?:\/\/)/;

export default function BulkUploadView() {
  const addProduct = useSellerStore((s) => s.addProduct);
  const [rows, setRows] = useState<BulkRow[]>([BLANK_ROW, BLANK_ROW, BLANK_ROW]);
  const [rowErrors, setRowErrors] = useState<string[]>([]);
  const [submittedCount, setSubmittedCount] = useState<number | null>(null);

  const updateRow = (i: number, patch: Partial<BulkRow>) =>
    setRows((prev) => prev.map((r, j) => (j === i ? { ...r, ...patch } : r)));

  const addRow = () => setRows((prev) => [...prev, { ...BLANK_ROW }]);

  const removeRow = (i: number) => {
    setRows((prev) => {
      const next = prev.filter((_, j) => j !== i);
      return next.length > 0 ? next : [BLANK_ROW];
    });
  };

  const validRowCount = rows.length;

  const handleSubmit = () => {
    const errors = rows.map((row) => {
      const messages: string[] = [];
      if (!row.name.trim()) messages.push("Product name is required.");
      if (!row.price || Number(row.price) <= 0)
        messages.push("Price must be greater than 0.");
      if (row.stock === "" || Number(row.stock) < 0)
        messages.push("Stock must be 0 or more.");
      if (!row.category) messages.push("Select a category.");
      if (row.image.trim() && !URL_OR_PATH_RE.test(row.image.trim()))
        messages.push("Image must be a URL or path.");
      return messages;
    });

    const hasErrors = errors.some((e) => e.length > 0);
    setRowErrors(errors.map((e) => e.join(" ")));
    if (hasErrors) return;

    const now = Date.now();
    rows.forEach((row, i) => {
      addProduct({
        id: `sp-${now}-${i}`,
        name: row.name.trim(),
        category: row.category,
        sku: `BULK-${(now % 100000).toString().padStart(5, "0")}-${i + 1}`,
        price: Number(row.price),
        stock: Number(row.stock),
        image: row.image.trim() || undefined,
      });
    });

    setSubmittedCount(rows.length);
    setRows([BLANK_ROW, BLANK_ROW, BLANK_ROW]);
    setRowErrors([]);
  };

  if (submittedCount !== null) {
    return (
      <div className="mx-auto max-w-lg">
        <div className="rounded-card border border-white/10 bg-navy-800 p-8 text-center shadow-neu-out">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success/15 text-success shadow-neu-in">
            <FiCheckCircle className="text-3xl" />
          </span>
          <h2 className="mt-5 font-heading text-2xl font-bold text-white">
            {submittedCount} product{submittedCount === 1 ? "" : "s"} submitted!
          </h2>
          <p className="mt-2 text-sm text-gray-400">
            All rows are now <span className="font-semibold text-amber-400">Pending Review</span>.
            Our team checks bulk submissions before they go live.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/seller/products"
              className="rounded bg-gold-500 px-6 py-3 text-sm font-semibold text-navy-950 shadow-neu-out transition-all hover:shadow-neu-in"
            >
              Go to Products
            </Link>
            <button
              type="button"
              onClick={() => setSubmittedCount(null)}
              className="rounded bg-navy-700 px-6 py-3 text-sm font-medium text-gray-200 shadow-neu-out transition-all hover:text-gold-400 hover:shadow-neu-in"
            >
              Upload More
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400">
            Catalog · Bulk Upload
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Bulk Upload
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Add many products at once, then submit them all for review.
          </p>
        </div>
        <button
          type="button"
          onClick={addRow}
          className="inline-flex items-center gap-2 rounded bg-gold-500 px-5 py-2.5 text-sm font-semibold text-navy-950 shadow-neu-out transition-all hover:shadow-neu-in"
        >
          <FiPlus className="text-base" />
          Add Row
        </button>
      </div>

      <div className="mt-5 rounded-card border border-dashed border-white/15 bg-navy-900/40 p-4 text-xs leading-relaxed text-gray-500">
        Enter one product per row. Required columns:{" "}
        <span className="text-gray-300">name, price, stock, category</span>.
        Image can be a URL or a store asset path. Rows are validated before
        submission.
      </div>

      <div className="mt-5 overflow-hidden rounded-card border border-white/10 bg-navy-800 shadow-neu-out">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-gray-500">
                <th className="px-5 py-3.5 font-medium">#</th>
                <th className="px-5 py-3.5 font-medium">Name</th>
                <th className="px-5 py-3.5 font-medium">Price (৳)</th>
                <th className="px-5 py-3.5 font-medium">Stock</th>
                <th className="px-5 py-3.5 font-medium">Category</th>
                <th className="px-5 py-3.5 font-medium">Image URL</th>
                <th className="px-5 py-3.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {rows.map((row, i) => (
                <tr key={i}>
                  <td className="px-5 py-4 text-xs font-semibold text-gray-500">
                    {i + 1}
                  </td>
                  <td className="min-w-[220px] px-5 py-4">
                    <input
                      type="text"
                      value={row.name}
                      onChange={(e) => updateRow(i, { name: e.target.value })}
                      placeholder="Product name"
                      className={cellInput(!!rowErrors[i])}
                    />
                  </td>
                  <td className="px-5 py-4">
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={row.price}
                      onChange={(e) => updateRow(i, { price: e.target.value })}
                      placeholder="0"
                      className={cellInput(!!rowErrors[i])}
                    />
                  </td>
                  <td className="px-5 py-4">
                    <input
                      type="number"
                      min="0"
                      value={row.stock}
                      onChange={(e) => updateRow(i, { stock: e.target.value })}
                      placeholder="0"
                      className={cellInput(!!rowErrors[i])}
                    />
                  </td>
                  <td className="min-w-[180px] px-5 py-4">
                    <select
                      value={row.category}
                      onChange={(e) => updateRow(i, { category: e.target.value })}
                      className={cellInput(!!rowErrors[i])}
                    >
                      {CATALOG_CATEGORIES.map((c) => (
                        <option key={c.slug} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="min-w-[220px] px-5 py-4">
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={row.image}
                        onChange={(e) => updateRow(i, { image: e.target.value })}
                        placeholder="/products/... or https://..."
                        className={cellInput(!!rowErrors[i])}
                      />
                      {URL_OR_PATH_RE.test(row.image.trim()) && (
                        <div className="h-9 w-9 shrink-0 overflow-hidden rounded bg-navy-700">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={row.image.trim()}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      aria-label={`Remove row ${i + 1}`}
                      onClick={() => removeRow(i)}
                      className="flex h-8 w-8 items-center justify-center rounded bg-navy-700 text-gray-400 shadow-neu-out transition-all hover:text-danger hover:shadow-neu-in"
                    >
                      <FiTrash2 className="text-sm" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rowErrors.some((e) => e) && (
          <div className="border-t border-white/10 bg-navy-900/40 px-5 py-3">
            {rowErrors.map((err, i) =>
              err ? (
                <p key={i} className="text-xs text-danger">
                  Row {i + 1}: {err}
                </p>
              ) : null
            )}
          </div>
        )}
      </div>

      <div className="mt-6 flex flex-col items-center justify-between gap-4 rounded-card border border-white/10 bg-navy-800 p-5 shadow-neu-out sm:flex-row">
        <p className="text-sm text-gray-400">
          <span className="font-heading font-bold text-white">
            {validRowCount}
          </span>{" "}
          {validRowCount === 1 ? "row" : "rows"} ready to submit
        </p>
        <button
          type="button"
          onClick={handleSubmit}
          className="inline-flex items-center gap-2 rounded bg-gold-500 px-8 py-3 text-sm font-semibold text-navy-950 shadow-neu-out transition-all hover:shadow-neu-in"
        >
          <FiUpload className="text-base" />
          Submit All for Review
        </button>
      </div>
    </div>
  );
}

function cellInput(hasError: boolean) {
  return `w-full rounded bg-navy-900 px-3 py-2.5 text-sm text-white placeholder-gray-500 shadow-neu-in outline-none transition-colors focus:ring-2 focus:ring-gold-500/50 ${
    hasError ? "ring-2 ring-danger/70" : ""
  }`;
}
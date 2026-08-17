"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  FiCheck,
  FiCheckCircle,
  FiPlus,
  FiTrash2,
  FiUpload,
} from "react-icons/fi";
import { useSellerStore } from "@/store/seller";
import { useCatalogStore } from "@/store/admin";
import type { SellerProduct, SellerVariant } from "@/lib/seller";
import { formatBDT } from "@/lib/orders";

const MAX_IMAGES = 5;
const SKU_RE = /^[A-Za-z0-9-]+$/;

export default function ProductForm() {
  const [key, setKey] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [last, setLast] = useState<SellerProduct | null>(null);
  const [submitError, setSubmitError] = useState("");

  const handleSubmitSuccess = (product: SellerProduct) => {
    setLast(product);
    setSubmitted(true);
  };

  if (submitted && last) {
    return <SuccessPanel product={last} onAnother={() => {
      setKey((k) => k + 1);
      setSubmitted(false);
      setSubmitError("");
    }} />;
  }

  return (
    <FormBody
      key={key}
      submitError={submitError}
      onSubmit={async (product) => {
        const ok = await addProductViaApi(product);
        if (ok) {
          handleSubmitSuccess(product);
        } else {
          setSubmitError(
            "Could not submit the product. Make sure you are logged in as a seller and have added at least one image."
          );
        }
      }}
    />
  );
}

async function addProductViaApi(product: SellerProduct) {
  return useSellerStore
    .getState()
    .addProduct({
      id: product.id,
      name: product.name,
      description: product.description,
      category: product.category,
      subcategory: product.subcategory,
      sku: product.sku,
      brand: product.brand,
      price: product.price,
      discountPrice: product.discountPrice,
      stock: product.stock,
      image: product.image,
      colors: product.colors,
      sizes: product.sizes,
      weight: product.weight,
      warranty: product.warranty,
      variants: product.variants,
    });
}

function FormBody({
  onSubmit,
  submitError,
}: {
  onSubmit: (product: SellerProduct) => void;
  submitError?: string;
}) {
  const categories = useCatalogStore((s) => s.categories);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [videoUrl, setVideoUrl] = useState("");
  const [category, setCategory] = useState(categories[0]?.name ?? "");
  const [subcategory, setSubcategory] = useState(
    categories[0]?.subcategories[0] ?? ""
  );
  const [brand, setBrand] = useState("");
  const [price, setPrice] = useState("");
  const [discountPrice, setDiscountPrice] = useState("");
  const [stock, setStock] = useState("");
  const [weight, setWeight] = useState("");
  const [sku, setSku] = useState("");
  const [warranty, setWarranty] = useState("");

  const [colors, setColors] = useState<string[]>([]);
  const [sizes, setSizes] = useState<string[]>([]);
  const [colorInput, setColorInput] = useState("");
  const [sizeInput, setSizeInput] = useState("");
  const [variants, setVariants] = useState<SellerVariant[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const activeCategory = categories.find(
    (c) => c.name === category
  ) ?? categories[0];

  const variantTotal = variants.reduce((sum, v) => sum + (Number(v.stock) || 0), 0);
  const totalStock = variants.length > 0 ? variantTotal : Number(stock) || 0;

  const handleCategoryChange = (value: string) => {
    setCategory(value);
    const next = categories.find((c) => c.name === value);
    if (next) setSubcategory(next.subcategories[0]);
  };

  const addChip = (list: string[], setList: (v: string[]) => void, value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    if (list.includes(trimmed)) return;
    setList([...list, trimmed]);
  };

  const handleFileSelect = (files: FileList | null) => {
    if (!files) return;
    const remaining = MAX_IMAGES - images.length;
    const toAdd = Array.from(files).slice(0, remaining);
    const urls = toAdd.map((file) => URL.createObjectURL(file));
    setImages((prev) => [...prev, ...urls]);
  };

  const removeImage = (url: string) => {
    setImages((prev) => prev.filter((u) => u !== url));
    URL.revokeObjectURL(url);
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = "Product name is required.";
    if (!description.trim()) next.description = "Description is required.";
    if (description.trim().length < 20)
      next.description = "Description should be at least 20 characters.";
    if (!price || Number(price) <= 0)
      next.price = "Enter a valid price greater than 0.";
    if (discountPrice && (Number(discountPrice) <= 0 || Number(discountPrice) >= Number(price)))
      next.discountPrice = "Discount price must be between 0 and the regular price.";
    if (!sku.trim()) next.sku = "SKU is required.";
    else if (!SKU_RE.test(sku.trim()))
      next.sku = "SKU can only contain letters, numbers and dashes.";
    if (variants.length > 0) {
      const badRow = variants.find((v) => !v.color || !v.size || Number(v.stock) < 0);
      if (badRow) next.variants = "Every variant row needs a color, a size and a valid stock quantity.";
      if (variantTotal < 1) next.variants = "Total stock across variants must be at least 1.";
    } else if (!stock || Number(stock) < 1) {
      next.stock = "Stock quantity must be at least 1.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    const product: SellerProduct = {
      id: `sp-${Date.now()}`,
      name: name.trim(),
      description: description.trim(),
      category,
      subcategory,
      sku: sku.trim().toUpperCase(),
      brand: brand.trim() || undefined,
      price: Number(price),
      discountPrice: discountPrice ? Number(discountPrice) : undefined,
      stock: totalStock,
      image: images[0],
      colors: colors.length ? colors : undefined,
      sizes: sizes.length ? sizes : undefined,
      weight: weight.trim() || undefined,
      warranty: warranty.trim() || undefined,
      variants: variants.length ? variants : undefined,
      status: "Pending Review",
    };
    onSubmit(product);
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400">
            Catalog · Add Product
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-white sm:text-3xl">
            New Product
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Fill out the details below — it will be submitted for review.
          </p>
        </div>
      </div>

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit();
        }}
        className="mt-8 space-y-6"
      >
        <Section title="Basic Information">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Product name" error={errors.name} className="sm:col-span-2">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Premium Linen Shirt"
                className={inputClass(!!errors.name)}
              />
            </Field>
            <Field label="Category" error={errors.category}>
              <select
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className={inputClass(false)}
              >
                {categories.map((c) => (
                  <option key={c.slug} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Subcategory" error={errors.subcategory}>
              <select
                value={subcategory}
                onChange={(e) => setSubcategory(e.target.value)}
                className={inputClass(false)}
              >
                {activeCategory.subcategories.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Brand (optional)">
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="e.g. NovaTech"
                className={inputClass(false)}
              />
            </Field>
            <Field label="Warranty (optional)">
              <input
                type="text"
                value={warranty}
                onChange={(e) => setWarranty(e.target.value)}
                placeholder="e.g. 6 months replacement"
                className={inputClass(false)}
              />
            </Field>
            <Field label="Description" error={errors.description} className="sm:col-span-2">
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                placeholder="Describe the product, materials, features..."
                className={`${inputClass(!!errors.description)} resize-none`}
              />
            </Field>
          </div>
        </Section>

        <Section title="Media">
          <Field label={`Images (up to ${MAX_IMAGES})`}>
            {images.length > 0 && (
              <div className="mb-3 flex flex-wrap gap-3">
                {images.map((url) => (
                  <div key={url} className="relative h-20 w-20 overflow-hidden rounded-card bg-navy-700">
                    <Image
                      src={url}
                      alt="Product preview"
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                    <button
                      type="button"
                      aria-label="Remove image"
                      onClick={() => removeImage(url)}
                      className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded bg-navy-950/80 text-white transition-colors hover:text-danger"
                    >
                      <FiTrash2 className="text-xs" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            {images.length < MAX_IMAGES ? (
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded border border-dashed border-white/20 bg-navy-900/50 p-6 text-sm text-gray-400 transition-colors hover:border-gold-500/50 hover:text-gold-400">
                <FiUpload className="text-lg" />
                Upload product images
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => handleFileSelect(e.target.files)}
                />
              </label>
            ) : (
              <p className="text-xs text-gray-500">
                You can upload up to {MAX_IMAGES} images.
              </p>
            )}
          </Field>
          <div className="mt-4">
            <Field label="Video link (optional)">
              <input
                type="url"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="e.g. https://www.youtube.com/watch?v=..."
                className={inputClass(false)}
              />
            </Field>
          </div>
        </Section>

        <Section title="Pricing & Inventory">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Field label="Price (৳)" error={errors.price}>
              <input
                type="number"
                min="0"
                step="any"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="2490"
                className={inputClass(!!errors.price)}
              />
            </Field>
            <Field label="Discount price (optional)" error={errors.discountPrice}>
              <input
                type="number"
                min="0"
                step="any"
                value={discountPrice}
                onChange={(e) => setDiscountPrice(e.target.value)}
                placeholder="1890"
                className={inputClass(!!errors.discountPrice)}
              />
            </Field>
            <Field label="Weight (optional)">
              <input
                type="text"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="e.g. 1.2 kg"
                className={inputClass(false)}
              />
            </Field>
            <Field label="SKU" error={errors.sku}>
              <input
                type="text"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="e.g. KGF-0022"
                className={inputClass(!!errors.sku)}
              />
            </Field>
            <Field
              label="Stock quantity"
              error={errors.stock}
              hint={variants.length > 0 ? "Auto-calculated from variant stock below." : undefined}
            >
              <input
                type="number"
                min="0"
                step="any"
                value={variants.length > 0 ? String(variantTotal) : stock}
                onChange={(e) => setStock(e.target.value)}
                disabled={variants.length > 0}
                placeholder="0"
                className={`${inputClass(!!errors.stock)} disabled:opacity-60`}
              />
            </Field>
          </div>
        </Section>

        <Section title="Variants (Color & Size)">
          <div className="grid gap-4 sm:grid-cols-2">
            <ChipInput
              label="Colors"
              placeholder="e.g. White"
              value={colorInput}
              onChange={setColorInput}
              onAdd={(v) => {
                addChip(colors, setColors, v);
                setColorInput("");
              }}
              chips={colors}
              onRemove={(v) => setColors(colors.filter((c) => c !== v))}
            />
            <ChipInput
              label="Sizes"
              placeholder="e.g. M"
              value={sizeInput}
              onChange={setSizeInput}
              onAdd={(v) => {
                addChip(sizes, setSizes, v);
                setSizeInput("");
              }}
              chips={sizes}
              onRemove={(v) => setSizes(sizes.filter((s) => s !== v))}
            />
          </div>

          <div className="mt-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
                Per-color + per-size stock
              </p>
              <button
                type="button"
                onClick={() =>
                  setVariants((prev) => [
                    ...prev,
                    { color: colors[0] ?? "", size: sizes[0] ?? "", stock: 1 },
                  ])
                }
                className="inline-flex items-center gap-1.5 rounded bg-navy-700 px-3 py-1.5 text-xs font-semibold text-gold-400 shadow-neu-out transition-all hover:shadow-neu-in"
              >
                <FiPlus className="text-xs" />
                Add row
              </button>
            </div>

            {errors.variants && (
              <p className="mt-2 text-xs text-danger">{errors.variants}</p>
            )}

            {variants.length > 0 ? (
              <div className="mt-3 overflow-hidden rounded-card border border-white/10 shadow-neu-out">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[420px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-white/10 bg-navy-900/50 text-xs uppercase tracking-wider text-gray-500">
                        <th className="px-4 py-3 font-medium">Color</th>
                        <th className="px-4 py-3 font-medium">Size</th>
                        <th className="px-4 py-3 font-medium">Stock qty</th>
                        <th className="px-4 py-3" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {variants.map((variant, i) => (
                        <tr key={i}>
                          <td className="px-4 py-2.5">
                            <select
                              value={variant.color}
                              onChange={(e) =>
                                setVariants((prev) =>
                                  prev.map((v, j) => (j === i ? { ...v, color: e.target.value } : v))
                                )
                              }
                              className={inputClass(false)}
                            >
                              <option value="" disabled>
                                Select color
                              </option>
                              {colors.map((c) => (
                                <option key={c} value={c}>
                                  {c}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-4 py-2.5">
                            <select
                              value={variant.size}
                              onChange={(e) =>
                                setVariants((prev) =>
                                  prev.map((v, j) => (j === i ? { ...v, size: e.target.value } : v))
                                )
                              }
                              className={inputClass(false)}
                            >
                              <option value="" disabled>
                                Select size
                              </option>
                              {sizes.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-4 py-2.5">
                            <input
                              type="number"
                              min="0"
                              value={variant.stock}
                              onChange={(e) =>
                                setVariants((prev) =>
                                  prev.map((v, j) =>
                                    j === i ? { ...v, stock: Number(e.target.value) } : v
                                  )
                                )
                              }
                              className={inputClass(false)}
                            />
                          </td>
                          <td className="px-4 py-2.5 text-right">
                            <button
                              type="button"
                              aria-label="Remove variant row"
                              onClick={() =>
                                setVariants((prev) => prev.filter((_, j) => j !== i))
                              }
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
                <div className="flex items-center justify-between border-t border-white/10 bg-navy-900/40 px-4 py-3 text-sm">
                  <span className="text-gray-400">Total stock</span>
                  <span className="font-heading font-bold text-gold-400">
                    {variantTotal.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            ) : (
              <p className="mt-3 rounded bg-navy-900/40 px-4 py-2.5 text-xs text-gray-500">
                Add colors and sizes above, then break stock down per variant.
                If you skip this, the overall stock quantity is used.
              </p>
            )}
          </div>
        </Section>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
          {submitError && (
            <p className="text-xs font-medium text-danger">{submitError}</p>
          )}
          <Link
            href="/seller/products"
            className="rounded bg-navy-800 px-6 py-3 text-center text-sm font-semibold text-gray-300 shadow-neu-out transition-all hover:text-gold-400 hover:shadow-neu-in"
          >
            Cancel
          </Link>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded bg-gold-500 px-8 py-3 text-sm font-semibold text-navy-950 shadow-neu-out transition-all hover:shadow-neu-in"
          >
            <FiCheck className="text-sm" />
            Submit for Review
          </button>
        </div>
      </form>
    </div>
  );
}

function SuccessPanel({
  product,
  onAnother,
}: {
  product: SellerProduct;
  onAnother: () => void;
}) {
  return (
    <div className="mx-auto max-w-lg">
      <div className="rounded-card border border-white/10 bg-navy-800 p-8 text-center shadow-neu-out">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success/15 text-success shadow-neu-in">
          <FiCheckCircle className="text-3xl" />
        </span>
        <h2 className="mt-5 font-heading text-2xl font-bold text-white">
          Product submitted!
        </h2>
        <p className="mt-2 text-sm text-gray-400">
          <span className="font-semibold text-white">{product.name}</span> is
          now <span className="font-semibold text-amber-400">Pending Review</span>.
          Our team will review it shortly.
        </p>
        <dl className="mt-5 space-y-2 rounded bg-navy-900/50 p-4 text-left text-sm shadow-neu-in">
          <div className="flex justify-between">
            <dt className="text-gray-500">SKU</dt>
            <dd className="font-mono text-white">{product.sku}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500">Category</dt>
            <dd className="text-white">{product.category}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500">Price</dt>
            <dd className="text-white">{formatBDT(product.price)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500">Total stock</dt>
            <dd className="text-white">{product.stock.toLocaleString("en-IN")}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500">Status</dt>
            <dd className="font-semibold text-amber-400">Pending Review</dd>
          </div>
        </dl>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/seller/products"
            className="flex-1 rounded bg-gold-500 px-6 py-3 text-sm font-semibold text-navy-950 shadow-neu-out transition-all hover:shadow-neu-in"
          >
            Go to Products
          </Link>
          <button
            type="button"
            onClick={onAnother}
            className="flex-1 rounded bg-navy-700 px-6 py-3 text-sm font-medium text-gray-200 shadow-neu-out transition-all hover:text-gold-400 hover:shadow-neu-in"
          >
            Add Another Product
          </button>
        </div>
      </div>
    </div>
  );
}

function ChipInput({
  label,
  placeholder,
  value,
  onChange,
  onAdd,
  chips,
  onRemove,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  onAdd: (v: string) => void;
  chips: string[];
  onRemove: (v: string) => void;
}) {
  return (
    <div>
      <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-gray-400">
        {label}
      </span>
      <div className="flex gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              onAdd(value);
            }
          }}
          placeholder={placeholder}
          className={inputClass(false)}
        />
        <button
          type="button"
          onClick={() => onAdd(value)}
          className="shrink-0 rounded bg-navy-700 px-3 text-sm font-semibold text-gold-400 shadow-neu-out transition-all hover:shadow-neu-in"
        >
          Add
        </button>
      </div>
      {chips.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {chips.map((chip) => (
            <span
              key={chip}
              className="inline-flex items-center gap-1.5 rounded-full border border-gold-500/30 bg-gold-500/10 px-3 py-1 text-xs font-medium text-gold-400"
            >
              {chip}
              <button
                type="button"
                aria-label={`Remove ${chip}`}
                onClick={() => onRemove(chip)}
                className="text-gray-400 transition-colors hover:text-danger"
              >
                <FiTrash2 className="text-xs" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-card border border-white/10 bg-navy-800 p-6 shadow-neu-out">
      <h2 className="font-heading text-lg font-bold text-white">{title}</h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Field({
  label,
  error,
  hint,
  className,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={`block ${className ?? ""}`}>
      <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-gray-400">
        {label}
      </span>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-gray-500">{hint}</span>}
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
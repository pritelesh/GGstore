"use client";

import { useState } from "react";
import {
  FiCheck,
  FiEdit2,
  FiPlus,
  FiShield,
  FiTrash2,
} from "react-icons/fi";
import { useCatalogStore } from "@/store/admin";

export default function CategoriesView() {
  const { categories, addSubcategory, removeSubcategory, renameSubcategory } =
    useCatalogStore();
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState<{
    category: string;
    oldName: string;
  } | null>(null);
  const [editValue, setEditValue] = useState("");
  const [error, setError] = useState("");

  const totals = categories.reduce(
    (sum, c) => sum + c.subcategories.length,
    0
  );

  const handleAdd = (categoryName: string) => {
    const value = (draft[categoryName] ?? "").trim();
    if (!value) return;
    if (categories.find((c) => c.name === categoryName)?.subcategories.includes(value)) {
      setError(`"${value}" already exists under this category.`);
      return;
    }
    addSubcategory(categoryName, value);
    setDraft((prev) => ({ ...prev, [categoryName]: "" }));
    setError("");
  };

  const startEdit = (category: string, oldName: string) => {
    setEditing({ category, oldName });
    setEditValue(oldName);
    setError("");
  };

  const handleRename = (category: string, oldName: string) => {
    const value = editValue.trim();
    if (!value) return;
    if (value === oldName) {
      setEditing(null);
      return;
    }
    if (categories.find((c) => c.name === category)?.subcategories.includes(value)) {
      setError(`"${value}" already exists under this category.`);
      return;
    }
    renameSubcategory(category, oldName, value);
    setEditing(null);
    setEditValue("");
    setError("");
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400">
            Marketplace · Taxonomy
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Categories
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {categories.length} top-level categories · {totals} subcategories.
            Vendors pick from these lists — they can&apos;t create their own.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-gold-500/40 bg-white/5 px-4 py-1.5 text-[10px] font-medium uppercase tracking-[0.3em] text-gray-300">
          <FiShield className="text-sm text-gold-400" />
          Admin only
        </span>
      </div>

      {error && (
        <p className="mt-4 rounded bg-danger/10 px-4 py-2.5 text-sm text-danger">
          {error}
        </p>
      )}

      <div className="mt-6 grid items-start gap-4 lg:grid-cols-2">
        {categories.map((category) => (
          <div
            key={category.slug}
            className="rounded-card border border-white/10 bg-navy-800 p-5 shadow-neu-out"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-heading text-base font-bold text-white">
                  {category.name}
                </p>
                <p className="mt-0.5 text-xs uppercase tracking-wider text-gray-500">
                  /{category.slug} · {category.subcategories.length} subcategories
                </p>
              </div>
            </div>

            {category.subcategories.length > 0 ? (
              <ul className="mt-4 space-y-1.5">
                {category.subcategories.map((sub) => {
                  const isEditing =
                    editing?.category === category.name && editing.oldName === sub;
                  return (
                    <li key={sub} className="flex items-center gap-2">
                      {isEditing ? (
                        <div className="flex w-full items-center gap-2">
                          <input
                            type="text"
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            autoFocus
                            className="flex-1 rounded bg-navy-900 px-3 py-1.5 text-sm text-white shadow-neu-in outline-none focus:ring-2 focus:ring-gold-500/50"
                          />
                          <button
                            type="button"
                            aria-label="Save subcategory"
                            onClick={() => handleRename(category.name, sub)}
                            className="flex h-8 w-8 items-center justify-center rounded bg-success/20 text-success transition-colors hover:bg-success/30"
                          >
                            <FiCheck className="text-sm" />
                          </button>
                        </div>
                      ) : (
                        <>
                          <span className="flex-1 rounded bg-navy-900/60 px-3 py-1.5 text-sm text-gray-200">
                            {sub}
                          </span>
                          <button
                            type="button"
                            aria-label={`Rename ${sub}`}
                            onClick={() => startEdit(category.name, sub)}
                            className="flex h-8 w-8 items-center justify-center rounded bg-navy-700 text-gray-400 shadow-neu-out transition-all hover:text-gold-400 hover:shadow-neu-in"
                          >
                            <FiEdit2 className="text-xs" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete ${sub}`}
                            onClick={() => removeSubcategory(category.name, sub)}
                            className="flex h-8 w-8 items-center justify-center rounded bg-navy-700 text-gray-400 shadow-neu-out transition-all hover:text-danger hover:shadow-neu-in"
                          >
                            <FiTrash2 className="text-xs" />
                          </button>
                        </>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-4 rounded bg-navy-900/40 px-3 py-2.5 text-xs text-gray-500">
                No subcategories yet — add one below.
              </p>
            )}

            <div className="mt-4 flex gap-2 border-t border-white/10 pt-4">
              <input
                type="text"
                value={draft[category.name] ?? ""}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    [category.name]: e.target.value,
                  }))
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAdd(category.name);
                  }
                }}
                placeholder="New subcategory name"
                className="flex-1 rounded bg-navy-900 px-3 py-2 text-sm text-white placeholder-gray-500 shadow-neu-in outline-none focus:ring-2 focus:ring-gold-500/50"
              />
              <button
                type="button"
                onClick={() => handleAdd(category.name)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded bg-gold-500 px-3.5 py-2 text-sm font-semibold text-navy-950 shadow-neu-out transition-all hover:shadow-neu-in"
              >
                <FiPlus className="text-sm" />
                Add
              </button>
            </div>
          </div>
        ))}
      </div>

      <p className="mt-10 flex items-center gap-2 rounded-card border border-white/15 bg-navy-900/60 p-4 text-xs leading-relaxed text-gray-500">
        <FiShield className="shrink-0 text-gold-400" />
        Note: changes here update the options vendors see when adding products.
        The public category pages &amp; navigation stay aligned once the real
        database is wired in Phase 14.
      </p>
    </div>
  );
}
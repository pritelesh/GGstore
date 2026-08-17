import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FiChevronRight } from "react-icons/fi";
import CategoryExplorer from "@/components/sections/CategoryExplorer";
import { CATALOG_CATEGORIES } from "@/lib/catalog";
import { ensureStore, getCategoryBySlug, listProducts } from "@/lib/server/store";

interface CategoryPageProps {
  params: { slug: string };
}

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return CATALOG_CATEGORIES.map((category) => ({ slug: category.slug }));
}

export function generateMetadata({ params }: CategoryPageProps): Metadata {
  const category = getCategoryBySlug(params.slug);
  if (!category) return { title: "Category" };
  return {
    title: `${category.name}`,
    description: `Shop the best ${category.name} at KG Store — verified sellers, real products.`,
    openGraph: {
      title: `${category.name} | KG Store`,
      description: `Shop the best ${category.name} at KG Store — verified sellers, real products.`,
    },
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  await ensureStore();
  const category = getCategoryBySlug(params.slug);
  if (!category) notFound();

  const products = listProducts({ categorySlug: params.slug, status: "live" });

  return (
    <>
      <div className="border-b border-white/5 bg-navy-900/40">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs text-gray-400"
          >
            <Link href="/" className="transition-colors hover:text-gold-400">
              Home
            </Link>
            <FiChevronRight className="h-3.5 w-3.5" />
            <span className="font-medium text-gray-300">{category.name}</span>
          </nav>
          <h1 className="mt-3 font-heading text-4xl font-bold tracking-tight text-white sm:text-5xl">
            {category.name}
          </h1>
          <p className="mt-2 text-sm text-gray-300 sm:text-base">
            {products.length} products in {category.name.toLowerCase()}.
          </p>
        </div>
      </div>
      <CategoryExplorer category={category} products={products} />
    </>
  );
}
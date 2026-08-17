import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductDetail from "@/components/sections/ProductDetail";
import { CATALOG_PRODUCTS } from "@/lib/catalog";
import { ensureStore, getProductById, listProducts } from "@/lib/server/store";

interface ProductPageProps {
  params: { id: string };
}

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return Object.values(CATALOG_PRODUCTS)
    .flat()
    .map((product) => ({ id: product.id }));
}

export function generateMetadata({ params }: ProductPageProps): Metadata {
  const product = getProductById(params.id);
  if (!product) return { title: "Product" };
  return {
    title: `${product.name}`,
    description: `${product.name} — verified seller product on KG Store. ৳${product.price}.`,
    openGraph: {
      title: `${product.name} | KG Store`,
      description: `${product.name} — verified seller product on KG Store. ৳${product.price}.`,
      images: [{ url: product.image, width: 800, height: 1067, alt: product.name }],
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  await ensureStore();
  const product = getProductById(params.id);
  if (!product || product.status !== "live") notFound();

  const categorySlug = product.categorySlug;
  const related = listProducts({ categorySlug, status: "live" })
    .filter((p) => p.id !== product.id)
    .slice(0, 6);

  return (
    <ProductDetail
      product={product}
      categorySlug={categorySlug}
      related={related}
    />
  );
}
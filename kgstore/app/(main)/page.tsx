import type { Metadata } from "next";
import Hero from "@/components/sections/Hero";
import FeaturedProducts from "@/components/sections/FeaturedProducts";
import CategoryShowcase from "@/components/sections/CategoryShowcase";
import CourierTrust from "@/components/sections/CourierTrust";
import { CATEGORIES_SHOWCASE } from "@/lib/showcase";

export const metadata: Metadata = {
  title: "KG Store",
  description:
    "Verified sellers, real products, doorstep delivery across Bangladesh. Shop fashion, electronics, home & living, beauty and sports.",
  openGraph: {
    title: "KG Store",
    description:
      "Verified sellers, real products, doorstep delivery across Bangladesh.",
  },
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedProducts />
      {CATEGORIES_SHOWCASE.map((category) => (
        <CategoryShowcase key={category.slug} category={category} />
      ))}
      <CourierTrust />
    </>
  );
}
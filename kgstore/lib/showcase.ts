export interface ShowcaseProduct {
  id: string;
  name: string;
  price: number;
  image: string;
}

export interface ShowcaseCategory {
  slug: string;
  name: string;
  tagline: string;
  accent: string;
  bannerImage: string;
  products: ShowcaseProduct[];
}

function buildProducts(
  slug: string,
  entries: Array<{ name: string; price: number }>
): ShowcaseProduct[] {
  return entries.map((entry, index) => ({
    id: `${slug}-p${index + 1}`,
    name: entry.name,
    price: entry.price,
    image: `/showcase/${slug}/p${index + 1}.jpg`,
  }));
}

export const CATEGORIES_SHOWCASE: ShowcaseCategory[] = [
  {
    slug: "fashion",
    name: "Fashion & Clothing",
    tagline: "Trend-forward styles and everyday essentials for every wardrobe.",
    accent: "#D4AF37",
    bannerImage: "/showcase/fashion-banner.jpg",
    products: buildProducts("fashion", [
      { name: "Classic Denim Jacket", price: 2890 },
      { name: "Premium Street Sneakers", price: 3750 },
      { name: "Minimal Wrist Watch", price: 2490 },
      { name: "Soft Cotton Kurta", price: 1850 },
      { name: "Leather Tote Bag", price: 4300 },
    ]),
  },
  {
    slug: "electronics",
    name: "Electronics",
    tagline: "The latest gadgets, audio and smart devices at honest prices.",
    accent: "#3E6DF0",
    bannerImage: "/showcase/electronics-banner.jpg",
    products: buildProducts("electronics", [
      { name: "55-inch 4K Smart TV", price: 64900 },
      { name: "Wireless Earbuds", price: 3290 },
      { name: "Mechanical Keyboard", price: 4890 },
      { name: "20000mAh Power Bank", price: 2190 },
      { name: "Laptop Cooling Stand", price: 1200 },
    ]),
  },
  {
    slug: "home-living",
    name: "Home & Living",
    tagline: "Furniture, decor and everyday comforts to make your space feel like home.",
    accent: "#2ECC71",
    bannerImage: "/showcase/home-living-banner.jpg",
    products: buildProducts("home-living", [
      { name: "Ceramic Dinner Set", price: 3980 },
      { name: "Linen Blackout Curtains", price: 2450 },
      { name: "Philodendron in Pot", price: 890 },
      { name: "LED Floor Lamp", price: 3150 },
      { name: "Memory-Foam Cushion", price: 1350 },
    ]),
  },
  {
    slug: "beauty",
    name: "Beauty & Personal Care",
    tagline: "Skincare, makeup and self-care picks you can trust.",
    accent: "#E84393",
    bannerImage: "/showcase/beauty-banner.jpg",
    products: buildProducts("beauty", [
      { name: "Vitamin-C Glow Serum", price: 1490 },
      { name: "Skincare Gift Set", price: 2790 },
      { name: "Rose Eau de Parfum 50ml", price: 3250 },
      { name: "Hair Repair Kit", price: 1850 },
      { name: "Silk Hair Scrunchies", price: 450 },
    ]),
  },
  {
    slug: "sports",
    name: "Sports & Outdoors",
    tagline: "Gear up for training, matches and everything outdoors.",
    accent: "#F39C12",
    bannerImage: "/showcase/sports-banner.jpg",
    products: buildProducts("sports", [
      { name: "Running Sneakers", price: 3980 },
      { name: "Anti-Slip Yoga Mat", price: 1450 },
      { name: "Tournament Cricket Bat", price: 2450 },
      { name: "Fitness Tracker Band", price: 2150 },
      { name: "Pro Match Football", price: 1250 },
    ]),
  },
];
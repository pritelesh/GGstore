// Placeholder catalog data for the category pages and seed source for the
// in-memory / Mongo store. TODO: Remove the empty-name placeholder lists below
// once products are seeded through the real `Product` model (Phase 14).

export type { CatalogProduct } from "./types";
import type { CatalogProduct } from "./types";

export interface CatalogCategory {
  slug: string;
  name: string;
  subcategories: string[];
}

export const CATALOG_CATEGORIES: CatalogCategory[] = [
  {
    slug: "fashion",
    name: "Fashion & Clothing",
    subcategories: [
      "Men's Fashion",
      "Women's Fashion",
      "Kids & Baby Clothing",
      "Traditional Wear",
      "Western Wear",
      "T-Shirts",
      "Shirts",
      "Polo Shirts",
      "Panjabi & Kurta",
      "Saree",
      "Salwar Kameez",
      "Three Piece",
      "Jeans",
      "Pants & Trousers",
      "Shorts",
      "Hoodies & Sweatshirts",
      "Jackets & Coats",
      "Blazers",
      "Innerwear",
      "Sleepwear",
      "Shoes",
      "Sandals",
      "Sneakers",
      "Boots",
      "Slippers",
      "Bags & Backpacks",
      "Wallets",
      "Belts",
      "Caps & Hats",
      "Sunglasses",
      "Watches",
      "Jewelry & Fashion Accessories",
    ],
  },
  {
    slug: "electronics",
    name: "Electronics",
    subcategories: [
      "Mobile Phones",
      "Tablets",
      "Laptops",
      "Desktop Computers",
      "Monitors",
      "Computer Accessories",
      "Mobile Accessories",
      "Smart Watches",
      "Headphones & Earbuds",
      "Speakers",
      "Cameras & Photography",
      "Gaming Consoles & Accessories",
      "TVs",
      "Home Appliances",
      "Kitchen Appliances",
      "Air Conditioners",
      "Refrigerators",
      "Washing Machines",
      "Power Banks",
      "Chargers & Cables",
      "Storage Devices",
      "Networking Devices",
      "Printers & Scanners",
      "Smart Home Devices",
      "CCTV Systems",
    ],
  },
  {
    slug: "home-living",
    name: "Home & Living",
    subcategories: [
      "Furniture",
      "Home Decor",
      "Kitchen & Dining",
      "Kitchen Appliances",
      "Cookware",
      "Tableware",
      "Bedding & Mattresses",
      "Curtains & Blinds",
      "Lighting",
      "Storage & Organization",
      "Bathroom Accessories",
      "Cleaning Supplies",
      "Garden & Outdoor",
    ],
  },
  {
    slug: "beauty",
    name: "Beauty & Personal Care",
    subcategories: [
      "Skincare",
      "Hair Care",
      "Makeup",
      "Perfumes & Fragrances",
      "Men's Grooming",
      "Personal Care",
      "Bath & Body",
      "Beauty Tools",
      "Oral Care",
      "Organic & Herbal Products",
    ],
  },
  {
    slug: "sports",
    name: "Sports & Outdoors",
    subcategories: [
      "Fitness Equipment",
      "Gym Accessories",
      "Football",
      "Cricket",
      "Badminton",
      "Cycling",
      "Running",
      "Sportswear",
      "Sports Shoes",
      "Outdoor & Camping gear",
      "Yoga & Exercise Accessories",
      "Sports Accessories",
    ],
  },
];

type Seed = [
  name: string,
  price: number,
  subcategory: string,
  rating: number,
  sold: number,
  compareAtPrice?: number
];

function build(slug: string, seeds: Seed[]): CatalogProduct[] {
  const month = 7; // August 2026
  return seeds.map((seed, index) => ({
    id: `${slug}-c${index + 1}`,
    name: seed[0],
    price: seed[1],
    subcategory: seed[2],
    rating: seed[3],
    sold: seed[4],
    compareAtPrice: seed[5],
    image: `/showcase/${slug}/p${index + 1}.jpg`,
    // Newest items sort first; recency derives from position in the seed list.
    createdAt: new Date(Date.UTC(2026, month, Math.max(1, 15 - index))).toISOString(),
  }));
}

// TODO: Below placeholder lists will come from seeded `Product` documents
// grouped by `categoryId` (see Phase 1 seed plan).
export const CATALOG_PRODUCTS: Record<string, CatalogProduct[]> = {
  fashion: build("fashion", [
    ["Men's Casual Denim Shirt", 1890, "Men's Fashion", 4.6, 1240],
    ["Women's Printed Kaftan", 2250, "Women's Fashion", 4.4, 860, 2600],
    ["Kids Cotton Pajama Set", 990, "Kids & Baby Clothing", 4.7, 1520],
    ["Premium Panjabi Set", 3150, "Panjabi & Kurta", 4.8, 970],
    ["Silk Saree with Blouse", 6900, "Saree", 4.9, 460, 7900],
    ["Classic Slim-Fit Jeans", 2650, "Jeans", 4.5, 2140],
    ["Cotton T-Shirt 3-Pack", 1350, "T-Shirts", 4.6, 3310],
    ["Leather Formal Belt", 890, "Belts", 4.3, 1180],
    ["Polarized Sunglasses", 1490, "Sunglasses", 4.4, 730, 1900],
    ["Minimal Quartz Watch", 2790, "Watches", 4.7, 640],
    ["Canvas Slip-On Shoes", 2150, "Shoes", 4.5, 980],
    ["Everyday Tote Backpack", 2450, "Bags & Backpacks", 4.6, 560],
  ]),
  electronics: build("electronics", [
    ["55-inch 4K Smart TV", 64900, "TVs", 4.7, 210],
    ["Wireless Noise-Cancel Earbuds", 3290, "Headphones & Earbuds", 4.8, 1890, 4200],
    ["Smartphone 8/256GB", 32990, "Mobile Phones", 4.6, 980],
    ["Gaming Laptop 16GB", 118500, "Laptops", 4.8, 140],
    ["27-inch QHD Monitor", 27900, "Monitors", 4.5, 320],
    ["Portable Bluetooth Speaker", 3490, "Speakers", 4.4, 760, 4500],
    ["Smart Watch Pro", 6490, "Smart Watches", 4.3, 540],
    ["20000mAh Power Bank", 2190, "Power Banks", 4.7, 2210],
    ["Mechanical TKL Keyboard", 4890, "Computer Accessories", 4.6, 830],
    ["WiFi 6 Mesh Router", 4590, "Networking Devices", 4.5, 410],
    ["1TB NVMe SSD", 9900, "Storage Devices", 4.8, 380],
    ["Home CCTV Kit 2-Camera", 12400, "CCTV Systems", 4.6, 170, 14500],
  ]),
  "home-living": build("home-living", [
    ["L-Shape Sofa Set", 42500, "Furniture", 4.5, 95],
    ["Ceramic Dinner Set 24-Pc", 3980, "Kitchen & Dining", 4.7, 620],
    ["Linen Blackout Curtains", 2450, "Curtains & Blinds", 4.4, 940, 2900],
    ["LED Floor Lamp", 3150, "Lighting", 4.6, 480],
    ["Bamboo Shoe Organizer", 1450, "Storage & Organization", 4.3, 1150],
    ["Memory-Foam Comforter", 6800, "Bedding & Mattresses", 4.8, 360],
    ["Anti-Slip Bath Mat Set", 780, "Bathroom Accessories", 4.5, 1670],
    ["Cast Iron Cookware Set", 8560, "Cookware", 4.7, 210, 9800],
    ["Wooden Wall Clock", 1650, "Home Decor", 4.4, 430],
    ["Cordless Vacuum Cleaner", 15900, "Cleaning Supplies", 4.6, 130],
    ["Indoor Planter Trio", 2380, "Garden & Outdoor", 4.5, 280],
    ["Induction Cooktop", 6900, "Kitchen Appliances", 4.6, 190],
  ]),
  beauty: build("beauty", [
    ["Vitamin-C Glow Serum", 1490, "Skincare", 4.7, 1680, 1900],
    ["Argan Hair Repair Oil", 890, "Hair Care", 4.6, 2340],
    ["Matte Foundation", 1250, "Makeup", 4.5, 1120],
    ["Rose Eau de Parfum 50ml", 3250, "Perfumes & Fragrances", 4.8, 840],
    ["Beard Grooming Kit", 1650, "Men's Grooming", 4.4, 1320],
    ["Charcoal Face Wash", 520, "Personal Care", 4.5, 1980],
    ["Shower Ritual 3-Pack", 1990, "Bath & Body", 4.6, 760],
    ["Ionic Hair Dryer", 3650, "Beauty Tools", 4.7, 390, 4400],
    ["Whitening Toothpaste Trio", 640, "Oral Care", 4.5, 1510],
    ["Aloe Vera Body Lotion", 590, "Organic & Herbal Products", 4.4, 1240],
    ["Silk Hair Scrunchies", 390, "Hair Care", 4.3, 970],
    ["Hydra-Mist Facial Toner", 720, "Skincare", 4.5, 880],
  ]),
  sports: build("sports", [
    ["Running Shoes Lite", 3980, "Running", 4.7, 1420, 4500],
    ["Premium Anti-Slip Yoga Mat", 1450, "Yoga & Exercise Accessories", 4.8, 1860],
    ["Tournament Cricket Bat", 2450, "Cricket", 4.6, 730],
    ["Pro Match Football", 1250, "Football", 4.5, 2210],
    ["Adjustable Dumbbell 20kg", 8900, "Fitness Equipment", 4.7, 260, 9800],
    ["Resistance Band Set", 950, "Gym Accessories", 4.4, 1680],
    ["Carbon Badminton Racquet", 2850, "Badminton", 4.6, 540],
    ["Mountain Bike 26-inch", 33500, "Cycling", 4.5, 85],
    ["Dry-Fit Sportswear Set", 2450, "Sportswear", 4.5, 930],
    ["Camping Tent 4-Person", 12900, "Outdoor & Camping gear", 4.7, 140],
    ["Trail Walking Shoes", 3450, "Sports Shoes", 4.6, 610],
    ["Speed Jump Rope", 480, "Sports Accessories", 4.4, 1120],
  ]),
};

export function getCategory(slug: string) {
  return CATALOG_CATEGORIES.find((c) => c.slug === slug);
}

export function getCategoryProducts(slug: string) {
  return CATALOG_PRODUCTS[slug] ?? [];
}

export function getProductById(id: string) {
  for (const slug of Object.keys(CATALOG_PRODUCTS)) {
    const product = CATALOG_PRODUCTS[slug].find((p) => p.id === id);
    if (product) return { product, categorySlug: slug };
  }
  return null;
}

export function getRelatedProducts(id: string, limit = 6) {
  const entry = getProductById(id);
  if (!entry) return [];
  return CATALOG_PRODUCTS[entry.categorySlug]
    .filter((p) => p.id !== id)
    .slice(0, limit);
}
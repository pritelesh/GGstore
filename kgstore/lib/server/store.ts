import { randomUUID } from "crypto";
import bcrypt from "bcryptjs";
import type { QueryFilter } from "mongoose";
import { dbConnect, isDbConfigured } from "@/lib/db";
import {
  User,
  Vendor,
  Product,
  Category,
  Order,
  Withdrawal,
} from "@/models";
import type {
  CategoryDto,
  OrderDto,
  ProductDto,
  Role,
  UserDto,
  VendorDto,
  VendorStatus,
  WithdrawalDto,
} from "@/lib/types";
import { ORDER_STATUS_FLOW, type OrderStatus } from "@/lib/orders";
import { CATALOG_CATEGORIES, CATALOG_PRODUCTS } from "@/lib/catalog";
import { createCourierShipment } from "@/lib/server/courier";

type Mode = "memory" | "mongo";
let mode: Mode = "memory";
let initialized = false;

interface MemoryUser extends UserDto {
  password: string;
}

const users = new Map<string, MemoryUser>();
const vendors = new Map<string, VendorDto>();
const products = new Map<string, ProductDto>();
const categories = new Map<string, CategoryDto>();
const orders = new Map<string, OrderDto>();
const withdrawals = new Map<string, WithdrawalDto>();

function slugify(str: string) {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

async function seed() {
  const now = new Date().toISOString();
  const pw = await bcrypt.hash("password123", 10);

  // Categories (the 5 fixed top-level from the catalog)
  for (const c of CATALOG_CATEGORIES) {
    categories.set(c.slug, { slug: c.slug, name: c.name, subcategories: [...c.subcategories] });
  }

  // Seed vendors
  const seedVendors: VendorDto[] = [
    { id: "v-1", storeName: "NovaTrend", ownerName: "Rakibul Hasan", email: "rakibul@novatrend.shop", phone: "01712345678", shopAddress: "House 24, Road 7, Dhanmondi, Dhaka", category: "Fashion & Clothing", description: "Premium lifestyle and streetwear products sourced from local artisans.", nid: { number: "1234567890", frontImage: "/categories/fashion.jpg", backImage: "/categories/fashion.jpg" }, business: { tradeLicense: "TL-4120-DHK", tin: "1122334455", bankName: "DBBL", bankAccount: "12345678901234" }, status: "Verified", balance: 186240, joinedAt: "2026-08-01T00:00:00.000Z" },
    { id: "v-2", storeName: "TechBazaar BD", ownerName: "Sadia Islam", email: "hello@techbazaar.shop", phone: "01837283945", shopAddress: "Shop 12, Bashundhara City, Dhaka", category: "Electronics", description: "Gadgets, accessories and smart home gear.", nid: { number: "0987654321", frontImage: "/categories/electronics.jpg", backImage: "/categories/electronics.jpg" }, business: { tradeLicense: "TL-4121-DHK", tin: "5566778899", bankName: "bKash Merchant", bankAccount: "01712341234" }, status: "Verified", balance: 95200, joinedAt: "2026-08-10T00:00:00.000Z" },
    { id: "v-3", storeName: "Cozy Nest Living", ownerName: "Fahim Chowdhury", email: "fahim@cozynest.shop", phone: "01911827364", shopAddress: "House 3, Road 2, Uttara, Dhaka", category: "Home & Living", description: "Home decor, dinnerware and soft furnishings.", nid: { number: "2233445566", frontImage: "/categories/home-living.jpg", backImage: "/categories/home-living.jpg" }, business: { tradeLicense: "TL-4122-DHK", bankName: "City Bank", bankAccount: "77889900112233" }, status: "Verified", balance: 41000, joinedAt: "2026-07-22T00:00:00.000Z" },
    { id: "v-4", storeName: "Glow & Grace", ownerName: "Nusrat Jahan", email: "nusrat@glowgrace.shop", phone: "01672837491", shopAddress: "Road 11, Banani, Dhaka", category: "Beauty & Personal Care", description: "Skincare and beauty products, cruelty-free.", nid: { number: "5566778899", frontImage: "/categories/beauty.jpg", backImage: "/categories/beauty.jpg" }, business: { tradeLicense: "TL-4123-DHK", tin: "9988776655", bankName: "Nagad Merchant", bankAccount: "01672837491" }, status: "Pending", balance: 0, joinedAt: "2026-08-12T00:00:00.000Z" },
    { id: "v-5", storeName: "FitZone Outdoors", ownerName: "Tanvir Ahmed", email: "tanvir@fitzone.shop", phone: "01536283456", shopAddress: "House 9, Road 4, Rajshahi", category: "Sports & Outdoors", description: "Fitness equipment, sports gear and outdoor essentials.", nid: { number: "6677889900", frontImage: "/categories/sports.jpg", backImage: "/categories/sports.jpg" }, business: { tradeLicense: "TL-4124-RJS", bankName: "One Bank", bankAccount: "01234567890112" }, status: "Suspended", balance: 12000, joinedAt: "2026-06-18T00:00:00.000Z" },
    { id: "v-6", storeName: "UrbanThread", ownerName: "Sabrina Akter", email: "sabrina@urbanthread.shop", phone: "01627372690", shopAddress: "Shop 8, New Market, Khulna", category: "Fashion & Clothing", description: "Modern fashion essentials with local fabric.", nid: { number: "8877665544", frontImage: "/categories/fashion.jpg", backImage: "/categories/fashion.jpg" }, business: { tradeLicense: "TL-4127-KHL", bankName: "bKash Merchant", bankAccount: "01627372690" }, status: "Pending", balance: 0, joinedAt: "2026-08-15T00:00:00.000Z" },
  ];
  for (const v of seedVendors) vendors.set(v.id, v);

  // Users
  const userSeeds: Array<Pick<MemoryUser, "id" | "name" | "email" | "password" | "role" | "vendorId"> & { phone?: string }> = [
    { id: "u-admin", name: "Shop Admin", email: "admin@kgstore.test", password: pw, role: "admin" },
    { id: "u-customer", name: "Demo Customer", email: "demo@kgstore.test", password: pw, role: "customer", phone: "01700000000" },
    { id: "u-vendor", name: "Rakibul Hasan", email: "vendor@kgstore.test", password: pw, role: "vendor", vendorId: "v-1", phone: "01712345678" },
  ];
  for (const u of userSeeds) {
    users.set(u.id, { id: u.id, name: u.name, email: u.email, password: u.password, role: u.role, vendorId: u.vendorId, phone: u.phone, createdAt: now });
  }

  // Products — most live, one pending per category for the approval queue
  for (const [slug, list] of Object.entries(CATALOG_PRODUCTS)) {
    const vendorId = slug === "fashion" || slug === "beauty" ? "v-6" : "v-2";
    const vendorName = vendors.get(vendorId)?.storeName ?? "KG Vendor";
    list.forEach((p, i) => {
      const status = i === 0 ? "pending" : "live";
      products.set(p.id, {
        ...p,
        categorySlug: slug,
        description: `${p.name} — quality product sold by ${vendorName}.`,
        images: [p.image],
        sku: `KGS-${slug.slice(0, 4).toUpperCase()}-${String(i + 1).padStart(3, "0")}`,
        stock: 50 + i * 7,
        colors: [],
        sizes: [],
        brand: "KG Select",
        status,
        vendorId,
        vendorName,
      });
    });
  }

  // Orders — a spread across the flow for the seeded vendors + demo customer
  const orderSeeds: Array<
    Omit<OrderDto, "placedAt"> & { placedAt: string }
  > = [
    { id: "ord-1", orderNumber: "KG-10001", customer: { name: "Demo Customer", phone: "01700000000", address: "House 12, Road 5, Dhanmondi", city: "Dhaka", area: "Dhanmondi" }, items: [{ productId: "electronics-c1", name: "55-inch 4K Smart TV", image: "/showcase/electronics/p1.jpg", price: 64900, quantity: 1 }], subtotal: 64900, deliveryFee: 0, total: 64900, payment: { method: "cod", status: "Pending" }, status: "Shipped", courier: { name: "Steadfast", trackingId: "KG88221100", trackingUrl: "https://steadfast.com.bd/tracking/?tracking_number=KG88221100" }, userId: "u-customer", vendorId: "v-2", vendorName: "TechBazaar BD", placedAt: "2026-08-13T09:00:00.000Z" },
    { id: "ord-2", orderNumber: "KG-10002", customer: { name: "Demo Customer", phone: "01700000000", address: "House 12, Road 5, Dhanmondi", city: "Dhaka", area: "Dhanmondi" }, items: [{ productId: "fashion-c1", name: "Men's Casual Denim Shirt", image: "/showcase/fashion/p1.jpg", price: 1890, quantity: 2, size: "M", color: "Blue" }], subtotal: 3780, deliveryFee: 60, total: 3840, payment: { method: "cod", status: "Pending" }, status: "Order Placed", userId: "u-customer", vendorId: "v-1", vendorName: "NovaTrend", placedAt: "2026-08-15T05:00:00.000Z" },
    { id: "ord-3", orderNumber: "KG-10003", customer: { name: "Rakibul Hasan", phone: "01712345678", address: "House 24, Road 7, Dhanmondi", city: "Dhaka", area: "Dhanmondi" }, items: [{ productId: "fashion-c2", name: "Women's Printed Kaftan", image: "/showcase/fashion/p2.jpg", price: 2250, quantity: 1 }], subtotal: 2250, deliveryFee: 60, total: 2310, payment: { method: "cod", status: "Pending" }, status: "Delivered", userId: "u-vendor", vendorId: "v-1", vendorName: "NovaTrend", placedAt: "2026-08-10T04:00:00.000Z" },
  ];
  for (const o of orderSeeds) orders.set(o.id, o);

  // Withdrawals
  const withdrawalSeeds: WithdrawalDto[] = [
    { id: "wd-1", vendorId: "v-1", vendorName: "NovaTrend", amount: 30000, method: "bKash", account: "018********45", status: "Pending", createdAt: "2026-08-11T04:00:00.000Z" },
    { id: "wd-2", vendorId: "v-1", vendorName: "NovaTrend", amount: 25000, method: "bKash", account: "018********45", status: "Completed", createdAt: "2026-08-02T04:00:00.000Z" },
    { id: "wd-3", vendorId: "v-2", vendorName: "TechBazaar BD", amount: 15000, method: "Nagad", account: "018********94", status: "Pending", createdAt: "2026-08-08T04:00:00.000Z" },
  ];
  for (const w of withdrawalSeeds) withdrawals.set(w.id, w);
}

/** Writes-through a mutation to MongoDB when a real connection is present. */
async function syncWrite(kind: string, dto: object) {
  if (mode !== "mongo") return;
  try {
    const now = new Date();
    switch (kind) {
      case "user": {
        const { id, ...rest } = dto as Record<string, unknown>;
        await User.findOneAndUpdate({ _id: id } as QueryFilter<unknown>, { $set: rest }, { upsert: true, setDefaultsOnInsert: true });
        break;
      }
      case "vendor": {
        const { id, ...rest } = dto as Record<string, unknown>;
        await Vendor.findOneAndUpdate({ _id: id } as QueryFilter<unknown>, { $set: { ...rest, slug: slugify(String((rest as Record<string, unknown>).storeName ?? id)) } }, { upsert: true, setDefaultsOnInsert: true });
        break;
      }
      case "product": {
        const { id, ...rest } = dto as Record<string, unknown>;
        const prod = rest as unknown as { name: string; vendorId?: string; categorySlug?: string };
        const cat = categories.get(prod.categorySlug ?? "");
        await Product.findOneAndUpdate(
          { _id: id } as QueryFilter<unknown>,
          {
            $set: {
              ...rest,
              categoryName: cat?.name,
              slug: `${slugify(prod.name)}-${String(id).slice(-6)}`,
              vendorId: prod.vendorId,
              images: rest.images ?? [rest.image],
            },
          },
          { upsert: true, setDefaultsOnInsert: true }
        );
        break;
      }
      case "category": {
        const rest = dto as Record<string, unknown>;
        await Category.findOneAndUpdate({ slug: String(rest.slug) }, { $set: rest }, { upsert: true, setDefaultsOnInsert: true });
        break;
      }
      case "order": {
        const { id, ...rest } = dto as Record<string, unknown>;
        const o = rest as unknown as { customer: { name: string; phone: string; address: string; area?: string; city: string }; payment: { method: string; status: string }; status: string; orderNumber?: string };
        const payStatus = ((o.payment?.status ?? "pending") as string).toLowerCase();
        await Order.findOneAndUpdate(
          { orderNumber: String(o?.orderNumber ?? id) },
          {
            $set: {
              ...rest,
              customerName: o.customer?.name,
              customerPhone: o.customer?.phone,
              shippingAddress: { street: o.customer?.address, area: o.customer?.area, city: o.customer?.city },
              paymentMethod: o.payment?.method,
              paymentStatus: payStatus.startsWith("paid") ? "paid" : payStatus.startsWith("failed") ? "failed" : "pending",
              status: o.status,
            },
          },
          { upsert: true, setDefaultsOnInsert: true }
        );
        break;
      }
      case "withdrawal": {
        const { id, ...rest } = dto as Record<string, unknown>;
        await Withdrawal.findOneAndUpdate({ _id: id } as QueryFilter<unknown>, { $set: rest }, { upsert: true, setDefaultsOnInsert: true });
        break;
      }
      default:
        break;
    }
    void now;
  } catch (err) {
    console.warn("[db] write-through failed for", kind, (err as Error).message);
  }
}

/** Loads existing MongoDB documents into the in-memory store once. */
async function loadFromMongo() {
  try {
    const [usersDoc, vendorsDoc, productsDoc, catsDoc, ordersDoc, wdsDoc] = await Promise.all([
      User.find().lean(),
      Vendor.find().lean(),
      Product.find().lean(),
      Category.find().lean(),
      Order.find().lean(),
      Withdrawal.find().lean(),
    ]);
    for (const u of usersDoc) {
      const id = String(u._id);
      users.set(id, {
        id,
        name: u.name,
        email: u.email,
        phone: u.phone ?? undefined,
        role: u.role as Role,
        vendorId: undefined,
        password: String(u.password ?? ""),
        createdAt: (u.createdAt as Date).toISOString(),
      });
    }
    for (const v of vendorsDoc) {
      const id = String(v._id);
      vendors.set(id, {
        id,
        userId: v.userId ? String(v.userId) : undefined,
        storeName: v.storeName,
        ownerName: v.ownerName ?? "",
        email: v.email ?? v.contactEmail ?? "",
        phone: v.phone ?? "",
        shopAddress: v.shopAddress ?? "",
        category: v.category ?? "",
        description: v.description ?? "",
        nid: { number: v.nid?.number ?? "", frontImage: v.nid?.frontImage ?? undefined, backImage: v.nid?.backImage ?? undefined },
        business: { tradeLicense: v.business?.tradeLicense ?? "", tin: v.business?.tin ?? "", bankName: v.business?.bankName ?? "", bankAccount: v.business?.bankAccount ?? "" },
        status: v.status as VendorStatus,
        balance: v.balance ?? 0,
        joinedAt: (v.createdAt as Date).toISOString(),
      });
    }
    for (const p of productsDoc) {
      const id = String(p._id);
      products.set(id, {
        id,
        name: p.name,
        price: p.price,
        compareAtPrice: p.compareAtPrice ?? undefined,
        image: p.images?.[0] ?? p.thumbnail ?? "",
        subcategory: (p as unknown as { subcategory?: string }).subcategory ?? "",
        categorySlug: (p as unknown as { categorySlug?: string }).categorySlug ?? "",
        rating: p.rating ?? 0,
        sold: p.sold ?? 0,
        createdAt: (p.createdAt as Date).toISOString(),
        description: p.description,
        images: p.images ?? [],
        brand: p.brand ?? "",
        sku: p.sku ?? "",
        stock: p.stock ?? 0,
        colors: p.colors ?? [],
        sizes: p.sizes ?? [],
        weight: p.weight ?? undefined,
        warranty: p.warranty ?? undefined,
        status: p.status as ProductDto["status"],
        vendorId: p.vendorId ? String(p.vendorId) : "v-1",
        vendorName: p.vendorName ?? "",
        rejectionReason: p.rejectionReason ?? undefined,
      });
    }
    for (const c of catsDoc) {
      const id = String(c._id);
      void id;
      if (c.slug && c.subcategories) {
        categories.set(c.slug, { slug: c.slug, name: c.name, subcategories: c.subcategories ?? [] });
      }
    }
    for (const o of ordersDoc) {
      const id = String(o._id);
      orders.set(id, {
        id,
        orderNumber: o.orderNumber,
        customer: { name: o.customerName, phone: o.customerPhone ?? "", address: o.shippingAddress?.street ?? "", city: o.shippingAddress?.city ?? "", area: o.shippingAddress?.area ?? "" },
        items: (o.items ?? []).map((it) => ({ productId: String((it as { productId: unknown }).productId), name: it.name, image: it.image ?? undefined, price: it.price, quantity: it.quantity, size: it.size ?? undefined, color: it.color ?? undefined })),
        subtotal: o.subtotal,
        deliveryFee: o.deliveryFee ?? 0,
        total: o.total,
        payment: { method: (o.paymentMethod as "bkash") ?? "cod", status: (o.paymentStatus ?? "pending") === "paid" ? "Paid" : "Pending" },
        status: o.status as OrderStatus,
        courier: o.courier?.name ? { name: o.courier.name, trackingId: o.courier.trackingId ?? "", trackingUrl: o.courier.trackingUrl ?? undefined } : undefined,
        userId: o.userId ? String(o.userId) : undefined,
        vendorId: o.vendorId ? String(o.vendorId) : undefined,
        vendorName: o.vendorName ?? "",
        placedAt: (o.createdAt as Date).toISOString(),
      });
    }
    for (const w of wdsDoc) {
      const id = String(w._id);
      withdrawals.set(id, {
        id,
        vendorId: String(w.vendorId),
        vendorName: w.vendorName ?? "",
        amount: w.amount,
        method: w.method,
        account: w.account ?? undefined,
        status: w.status as WithdrawalDto["status"],
        createdAt: (w.createdAt as Date).toISOString(),
      });
    }
  } catch (err) {
    console.warn("[db] failed to load collections into memory:", (err as Error).message);
  }
}

export async function ensureStore() {
  if (initialized) return;
  initialized = true;
  if (isDbConfigured()) {
    const conn = await dbConnect();
    if (conn) {
      mode = "mongo";
      await loadFromMongo();
      if (users.size === 0 && products.size === 0) await seed();
      return;
    }
  }
  mode = "memory";
  await seed();
}

export async function resetStore() {
  users.clear(); vendors.clear(); products.clear(); categories.clear(); orders.clear(); withdrawals.clear();
  initialized = false;
  await ensureStore();
}

/* ------------------------------------------------------------------ */
/* Users                                                               */
/* ------------------------------------------------------------------ */

export function toPublicUser(u: MemoryUser): UserDto {
  const { password: _pw, ...rest } = u;
  void _pw;
  return rest;
}

export async function findUserByEmail(email: string): Promise<MemoryUser | null> {
  const lower = email.toLowerCase().trim();
  for (const u of Array.from(users.values())) if (u.email === lower) return u;
  return null;
}

export async function findUserById(id: string) {
  return users.get(id) ?? null;
}

export async function listAllUsers() {
  return Array.from(users.values());
}

export async function createUser(input: { name: string; email: string; phone?: string; password: string; role: Role; vendorId?: string }): Promise<MemoryUser> {
  const user: MemoryUser = {
    id: `u-${randomUUID().slice(0, 8)}`,
    name: input.name,
    email: input.email.toLowerCase().trim(),
    phone: input.phone,
    role: input.role,
    vendorId: input.vendorId,
    password: await bcrypt.hash(input.password, 10),
    createdAt: new Date().toISOString(),
  };
  users.set(user.id, user);
  await syncWrite("user", user);
  return user;
}

/* ------------------------------------------------------------------ */
/* Vendors                                                             */
/* ------------------------------------------------------------------ */

export function listVendors(filter?: { status?: VendorStatus }) {
  const all = Array.from(vendors.values());
  if (filter?.status) return all.filter((v) => v.status === filter.status);
  return all;
}

export function getVendor(id: string) {
  return vendors.get(id) ?? null;
}

export function getVendorByUserId(userId: string) {
  for (const v of Array.from(vendors.values())) if (v.userId === userId) return v;
  return null;
}

export async function createVendor(input: {
  userId?: string;
  storeName: string;
  ownerName: string;
  email: string;
  phone: string;
  shopAddress: string;
  category: string;
  description?: string;
  nidNumber: string;
  tradeLicense?: string;
}): Promise<VendorDto> {
  const vendor: VendorDto = {
    id: `v-${randomUUID().slice(0, 8)}`,
    userId: input.userId,
    storeName: input.storeName,
    ownerName: input.ownerName,
    email: input.email,
    phone: input.phone,
    shopAddress: input.shopAddress,
    category: input.category,
    description: input.description ?? "",
    nid: { number: input.nidNumber },
    business: { tradeLicense: input.tradeLicense ?? "", bankName: "bKash", bankAccount: input.phone },
    status: "Pending",
    balance: 0,
    joinedAt: new Date().toISOString(),
  };
  vendors.set(vendor.id, vendor);
  if (input.userId) {
    const user = users.get(input.userId);
    if (user) {
      user.vendorId = vendor.id;
      await syncWrite("user", user);
    }
  }
  await syncWrite("vendor", vendor);
  return vendor;
}

export async function setVendorStatus(id: string, status: VendorStatus) {
  const vendor = vendors.get(id);
  if (!vendor) return null;
  vendor.status = status;
  await syncWrite("vendor", vendor);
  return vendor;
}

/* ------------------------------------------------------------------ */
/* Products                                                            */
/* ------------------------------------------------------------------ */

export function listProducts(filters?: {
  status?: ProductDto["status"];
  categorySlug?: string;
  q?: string;
  vendorId?: string;
  limit?: number;
}) {
  let all = Array.from(products.values());
  if (filters?.status) all = all.filter((p) => p.status === filters.status);
  if (filters?.categorySlug) all = all.filter((p) => p.categorySlug === filters.categorySlug);
  if (filters?.vendorId) all = all.filter((p) => p.vendorId === filters.vendorId);
  if (filters?.q) {
    const q = filters.q.toLowerCase();
    all = all.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.subcategory.toLowerCase().includes(q) ||
        p.brand?.toLowerCase().includes(q) ||
        p.sku?.toLowerCase().includes(q)
    );
  }
  if (filters?.limit) all = all.slice(0, filters.limit);
  return all;
}

export function getProductById(id: string) {
  return products.get(id) ?? null;
}

export async function createProduct(input: {
  vendorId: string;
  name: string;
  description: string;
  categorySlug: string;
  subcategory: string;
  price: number;
  compareAtPrice?: number;
  stock: number;
  images: string[];
  sku?: string;
  brand?: string;
  weight?: string;
  warranty?: string;
  colors?: string[];
  sizes?: string[];
  variants?: ProductDto["variants"];
}): Promise<ProductDto> {
  const vendor = vendors.get(input.vendorId);
  const cat = categories.get(input.categorySlug);
  const product: ProductDto = {
    id: `p-${randomUUID().slice(0, 8)}`,
    name: input.name,
    price: input.price,
    compareAtPrice: input.compareAtPrice,
    image: input.images[0] ?? "",
    subcategory: input.subcategory,
    categorySlug: input.categorySlug,
    rating: 0,
    sold: 0,
    createdAt: new Date().toISOString(),
    description: input.description,
    images: input.images,
    sku: input.sku ?? `KGS-${randomUUID().slice(0, 6).toUpperCase()}`,
    stock: input.stock,
    colors: input.colors ?? [],
    sizes: input.sizes ?? [],
    weight: input.weight,
    warranty: input.warranty,
    variants: input.variants,
    brand: input.brand,
    status: "pending",
    vendorId: input.vendorId,
    vendorName: vendor?.storeName ?? "KG Vendor",
    ...(cat ? { categorySlug: cat.slug } : {}),
  };
  products.set(product.id, product);
  await syncWrite("product", product);
  return product;
}

export async function patchProduct(id: string, patch: Partial<ProductDto>) {
  const product = products.get(id);
  if (!product) return null;
  Object.assign(product, patch);
  await syncWrite("product", product);
  return product;
}

export async function setProductStatus(id: string, status: ProductDto["status"], rejectionReason?: string) {
  const product = products.get(id);
  if (!product) return null;
  product.status = status;
  if (status === "rejected") product.rejectionReason = rejectionReason;
  if (status === "live") product.rejectionReason = undefined;
  await syncWrite("product", product);
  return product;
}

export async function deleteProduct(id: string) {
  const product = products.get(id);
  if (!product) return false;
  if (mode === "mongo") {
    try {
      await (await import("@/models")).Product.deleteOne({ _id: id });
    } catch (err) {
      console.warn("[db] delete failed for product", id, (err as Error).message);
    }
  }
  return products.delete(id);
}

/* ------------------------------------------------------------------ */
/* Categories                                                          */
/* ------------------------------------------------------------------ */

export function listCategories(): CategoryDto[] {
  return Array.from(categories.values());
}

export function getCategoryBySlug(slug: string) {
  return categories.get(slug) ?? null;
}

export async function setCategorySubcategories(slug: string, subcategories: string[]) {
  const cat = categories.get(slug);
  if (!cat) return null;
  cat.subcategories = subcategories;
  await syncWrite("category", { id: slug, slug, name: cat.name, subcategories });
  return cat;
}

/* ------------------------------------------------------------------ */
/* Orders                                                              */
/* ------------------------------------------------------------------ */

export function buildOrderNumber(): string {
  return `KG-${Math.floor(10000 + Math.random() * 90000)}`;
}

export async function createOrder(input: {
  userId?: string;
  customer: { name: string; phone: string; address: string; city: string; area: string };
  items: Array<{ productId: string; name: string; image?: string; price: number; quantity: number; size?: string; color?: string }>;
  subtotal: number;
  deliveryFee: number;
  total: number;
  paymentMethod: "bkash" | "nagad" | "cod";
}): Promise<OrderDto> {
  const first = products.get(input.items[0]?.productId ?? "");
  const order: OrderDto = {
    id: `ord-${randomUUID().slice(0, 8)}`,
    orderNumber: buildOrderNumber(),
    customer: input.customer,
    items: input.items,
    subtotal: input.subtotal,
    deliveryFee: input.deliveryFee,
    total: input.total,
    payment: {
      method: input.paymentMethod,
      status: input.paymentMethod === "cod" ? "Pending (COD)" : "Pending",
    },
    status: "Order Placed",
    userId: input.userId,
    vendorId: first?.vendorId,
    vendorName: first?.vendorName,
    placedAt: new Date().toISOString(),
  };
  orders.set(order.id, order);
  if (order.vendorId) {
    const vendor = vendors.get(order.vendorId);
    if (vendor) vendor.balance = (vendor.balance ?? 0) + order.total;
  }
  await syncWrite("order", order);
  await syncWrite("vendor", { id: order.vendorId, ...(vendors.get(order.vendorId ?? "") ?? {}) });
  return order;
}

export function listOrders(opts: { as?: Role; userId?: string; vendorId?: string }) {
  let all = Array.from(orders.values()).sort(
    (a, b) => new Date(b.placedAt).getTime() - new Date(a.placedAt).getTime()
  );
  if (opts.as === "vendor") all = all.filter((o) => o.vendorId === opts.vendorId);
  else if (opts.as === "customer") all = all.filter((o) => o.userId === opts.userId);
  return all;
}

export function getOrderById(id: string) {
  return orders.get(id) ?? null;
}

export async function advanceOrderStatus(
  id: string,
  input?: { courierName?: string; trackingId?: string; trackingUrl?: string }
): Promise<OrderDto | null> {
  const order = orders.get(id);
  if (!order) return null;
  const idx = ORDER_STATUS_FLOW.indexOf(order.status);
  if (idx === -1 || idx === ORDER_STATUS_FLOW.length - 1) return order;
  const next: OrderStatus = ORDER_STATUS_FLOW[idx + 1];
  order.status = next;
  if (next === "Shipped" && input?.courierName) {
    const name = input.courierName as "Steadfast" | "Pathao" | "RedX";
    try {
      const shipment = await createCourierShipment(name, order);
      order.courier = {
        name: shipment.provider,
        trackingId: shipment.trackingId,
        trackingUrl:
          input.trackingUrl ?? (shipment.trackingUrl || undefined),
      };
    } catch {
      order.courier = {
        name,
        trackingId:
          input.trackingId ?? `KG-${Date.now().toString().slice(-6)}`,
        trackingUrl: input.trackingUrl,
      };
    }
  } else if (next !== "Shipped" && input?.courierName && !order.courier) {
    order.courier = { name: input.courierName, trackingId: input.trackingId ?? "" };
  }
  await syncWrite("order", order);
  return order;
}

export async function markOrderPaid(orderId: string) {
  const order = orders.get(orderId);
  if (!order) return null;
  order.payment.status = "Paid";
  await syncWrite("order", order);
  return order;
}

export async function markOrderFailed(orderId: string) {
  const order = orders.get(orderId);
  if (!order) return null;
  order.payment.status = "Failed";
  await syncWrite("order", order);
  return order;
}

/* ------------------------------------------------------------------ */
/* Withdrawals                                                         */
/* ------------------------------------------------------------------ */

export function getWithdrawal(id: string) {
  return withdrawals.get(id) ?? null;
}

export function listWithdrawals(opts?: { vendorId?: string; status?: WithdrawalDto["status"] }) {
  let all = Array.from(withdrawals.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  if (opts?.vendorId) all = all.filter((w) => w.vendorId === opts.vendorId);
  if (opts?.status) all = all.filter((w) => w.status === opts.status);
  return all;
}

export async function createWithdrawal(input: { vendorId: string; amount: number; method: string; account?: string }): Promise<WithdrawalDto | null> {
  const vendor = vendors.get(input.vendorId);
  if (!vendor) return null;
  if (input.amount > (vendor.balance ?? 0)) return null;
  const withdrawal: WithdrawalDto = {
    id: `wd-${randomUUID().slice(0, 8)}`,
    vendorId: input.vendorId,
    vendorName: vendor.storeName,
    amount: input.amount,
    method: input.method,
    account: input.account,
    status: "Pending",
    createdAt: new Date().toISOString(),
  };
  vendor.balance = (vendor.balance ?? 0) - input.amount;
  withdrawals.set(withdrawal.id, withdrawal);
  await syncWrite("withdrawal", withdrawal);
  await syncWrite("vendor", vendor);
  return withdrawal;
}

export async function payWithdrawal(id: string) {
  const withdrawal = withdrawals.get(id);
  if (!withdrawal) return null;
  if (withdrawal.status === "Completed") return withdrawal;
  withdrawal.status = "Completed";
  await syncWrite("withdrawal", withdrawal);
  return withdrawal;
}

export function getVendorBalance(vendorId: string) {
  return vendors.get(vendorId)?.balance ?? 0;
}

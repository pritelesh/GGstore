import { NextResponse } from "next/server";
import { createProduct, ensureStore, listProducts } from "@/lib/server/store";
import { getSession } from "@/lib/server/auth";
import type { ProductDto } from "@/lib/types";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") ?? undefined;
  const categorySlug = searchParams.get("category") ?? undefined;
  const q = searchParams.get("q") ?? undefined;
  const vendorId = searchParams.get("vendorId") ?? undefined;
  const limitParam = searchParams.get("limit");
  const limit = limitParam ? Math.max(1, Math.min(200, Number(limitParam))) : undefined;

  await ensureStore();

  const filters: {
    status?: ProductDto["status"];
    categorySlug?: string;
    q?: string;
    vendorId?: string;
    limit?: number;
  } = {};
  if (status === "live" || status === "pending" || status === "rejected") filters.status = status;
  if (categorySlug) filters.categorySlug = categorySlug;
  if (q) filters.q = q;
  if (vendorId) filters.vendorId = vendorId;
  if (limit) filters.limit = limit;

  const items = listProducts(filters);
  return NextResponse.json({ ok: true, products: items });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "vendor") {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }
  if (!session.vendorId) {
    return NextResponse.json({ ok: false, message: "No vendor profile linked." }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ ok: false, message: "Invalid body." }, { status: 400 });
  }

  await ensureStore();

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const categorySlug = typeof body.categorySlug === "string" ? body.categorySlug : "";
  const subcategory = typeof body.subcategory === "string" ? body.subcategory : "";
  const price = Number(body.price);
  const stock = Number(body.stock ?? 0);
  const images = Array.isArray(body.images)
    ? body.images.filter((i: unknown) => typeof i === "string")
    : typeof body.image === "string"
      ? [body.image]
      : [];

  if (!name || !categorySlug || !Number.isFinite(price) || price <= 0 || images.length === 0) {
    return NextResponse.json(
      { ok: false, message: "Name, category, price and at least one image are required." },
      { status: 400 }
    );
  }

  const product = await createProduct({
    vendorId: session.vendorId,
    name,
    description,
    categorySlug,
    subcategory,
    price,
    compareAtPrice: Number.isFinite(Number(body.compareAtPrice)) ? Number(body.compareAtPrice) : undefined,
    stock: Number.isFinite(stock) ? stock : 0,
    images,
    sku: typeof body.sku === "string" ? body.sku : undefined,
    brand: typeof body.brand === "string" ? body.brand : undefined,
    weight: typeof body.weight === "string" ? body.weight : undefined,
    warranty: typeof body.warranty === "string" ? body.warranty : undefined,
    colors: Array.isArray(body.colors) ? body.colors.filter((c: unknown) => typeof c === "string") : undefined,
    sizes: Array.isArray(body.sizes) ? body.sizes.filter((s: unknown) => typeof s === "string") : undefined,
  });

  return NextResponse.json({ ok: true, message: "Product submitted for review.", product });
}
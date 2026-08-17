import { NextResponse } from "next/server";
import { ensureStore, getProductById, patchProduct } from "@/lib/server/store";
import { getSession } from "@/lib/server/auth";

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  await ensureStore();
  const product = getProductById(params.id);
  if (!product) {
    return NextResponse.json({ ok: false, message: "Product not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true, product });
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await getSession();
  if (!session || session.role !== "vendor") {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }

  await ensureStore();
  const product = getProductById(params.id);
  if (!product) {
    return NextResponse.json({ ok: false, message: "Product not found." }, { status: 404 });
  }
  if (product.vendorId !== session.vendorId) {
    return NextResponse.json({ ok: false, message: "Not your product." }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ ok: false, message: "Invalid body." }, { status: 400 });
  }

  const allowed = [
    "name",
    "description",
    "price",
    "compareAtPrice",
    "stock",
    "images",
    "sku",
    "brand",
    "weight",
    "warranty",
    "colors",
    "sizes",
    "variants",
    "subcategory",
  ];
  const patch: Record<string, unknown> = {};
  for (const key of allowed) {
    if (key in body) patch[key] = body[key];
  }

  if (patch.price !== undefined) patch.price = Number(patch.price);
  if (patch.stock !== undefined) patch.stock = Number(patch.stock);

  const updated = await patchProduct(params.id, patch as never);
  return NextResponse.json({ ok: true, product: updated });
}
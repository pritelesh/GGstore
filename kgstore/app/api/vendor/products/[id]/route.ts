import { NextResponse } from "next/server";
import { deleteProduct, ensureStore, getProductById, patchProduct } from "@/lib/server/store";
import { getSession } from "@/lib/server/auth";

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
  const allowed = ["stock", "price", "compareAtPrice", "description", "name", "sku", "brand", "weight", "warranty", "colors", "sizes", "images", "subcategory"];
  const patch: Record<string, unknown> = {};
  for (const key of allowed) {
    if (body && key in body) patch[key] = body[key];
  }
  if (patch.price !== undefined) patch.price = Number(patch.price);
  if (patch.stock !== undefined) patch.stock = Number(patch.stock);

  // Re-submit to review when content that affects approval changes.
  patch.status = "pending";
  if (patch.price !== undefined || patch.images !== undefined || patch.name !== undefined) {
    patch.rejectionReason = undefined;
  }

  const updated = await patchProduct(params.id, patch as never);
  return NextResponse.json({ ok: true, product: updated });
}

export async function DELETE(
  _request: Request,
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

  await deleteProduct(params.id);
  return NextResponse.json({ ok: true, message: "Product deleted." });
}
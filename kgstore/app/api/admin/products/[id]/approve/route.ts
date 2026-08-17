import { NextResponse } from "next/server";
import { ensureStore, getProductById, setProductStatus } from "@/lib/server/store";
import { getSession } from "@/lib/server/auth";

export async function POST(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }

  await ensureStore();
  const product = getProductById(params.id);
  if (!product) {
    return NextResponse.json({ ok: false, message: "Product not found." }, { status: 404 });
  }

  const updated = await setProductStatus(params.id, "live");
  return NextResponse.json({ ok: true, message: "Product approved.", product: updated });
}
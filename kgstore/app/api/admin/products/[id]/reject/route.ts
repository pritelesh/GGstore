import { NextResponse } from "next/server";
import { ensureStore, getProductById, setProductStatus } from "@/lib/server/store";
import { getSession } from "@/lib/server/auth";

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const reason =
    typeof body?.reason === "string" && body.reason.trim()
      ? body.reason.trim()
      : "Does not meet KGSTORE listing guidelines.";

  await ensureStore();
  const product = getProductById(params.id);
  if (!product) {
    return NextResponse.json({ ok: false, message: "Product not found." }, { status: 404 });
  }

  const updated = await setProductStatus(params.id, "rejected", reason);
  return NextResponse.json({ ok: true, message: "Product rejected.", product: updated });
}
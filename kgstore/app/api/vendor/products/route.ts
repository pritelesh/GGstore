import { NextResponse } from "next/server";
import { ensureStore, listProducts } from "@/lib/server/store";
import { getSession } from "@/lib/server/auth";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "vendor") {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }
  if (!session.vendorId) {
    return NextResponse.json({ ok: false, message: "No vendor profile linked." }, { status: 403 });
  }

  await ensureStore();
  const products = listProducts({ vendorId: session.vendorId });
  return NextResponse.json({ ok: true, products });
}
import { NextResponse } from "next/server";
import { ensureStore, listProducts } from "@/lib/server/store";
import { getSession } from "@/lib/server/auth";

export async function GET(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") ?? "pending";

  await ensureStore();
  const items =
    status === "live" || status === "pending" || status === "rejected"
      ? listProducts({ status })
      : listProducts();

  return NextResponse.json({ ok: true, products: items });
}
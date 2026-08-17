import { NextResponse } from "next/server";
import { ensureStore, listCategories } from "@/lib/server/store";
import { getSession } from "@/lib/server/auth";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }

  await ensureStore();
  return NextResponse.json({ ok: true, categories: listCategories() });
}
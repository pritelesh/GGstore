import { NextResponse } from "next/server";
import { ensureStore, listVendors } from "@/lib/server/store";
import { getSession } from "@/lib/server/auth";

export async function GET(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") ?? undefined;

  await ensureStore();
  const vendors =
    status === "Pending" ||
    status === "Verified" ||
    status === "Suspended" ||
    status === "Rejected"
      ? listVendors({ status })
      : listVendors();

  return NextResponse.json({ ok: true, vendors });
}
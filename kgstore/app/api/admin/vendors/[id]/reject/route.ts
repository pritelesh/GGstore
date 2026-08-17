import { NextResponse } from "next/server";
import { ensureStore, getVendor, setVendorStatus } from "@/lib/server/store";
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
  const status = body?.status === "Suspended" || body?.status === "Rejected" ? body.status : "Rejected";

  await ensureStore();
  const vendor = getVendor(params.id);
  if (!vendor) {
    return NextResponse.json({ ok: false, message: "Vendor not found." }, { status: 404 });
  }

  const updated = await setVendorStatus(params.id, status);
  return NextResponse.json({ ok: true, ...(status === "Suspended" ? { message: "Vendor suspended." } : { message: "Vendor rejected." }), vendor: updated });
}
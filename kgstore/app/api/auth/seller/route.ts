import { NextResponse } from "next/server";
import {
  createUser,
  createVendor,
  ensureStore,
  findUserByEmail,
  toPublicUser,
} from "@/lib/server/store";
import { createSession } from "@/lib/server/auth";

export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  if (!form) {
    return NextResponse.json(
      { ok: false, message: "Invalid form data." },
      { status: 400 }
    );
  }

  const str = (key: string) => String(form.get(key) ?? "").trim();
  const fullName = str("fullName");
  const mobile = str("mobile");
  const email = str("email");
  const password = str("password");
  const nid = str("nid");
  const address = str("address");
  const storeName = str("storeName");
  const storeDescription = str("storeDescription");

  const required = { fullName, mobile, email, password, nid, address, storeName };
  const missing = Object.entries(required).find(([, v]) => !v);
  if (missing) {
    return NextResponse.json(
      { ok: false, message: `Missing required field: ${missing[0]}` },
      { status: 400 }
    );
  }
  if (password.length < 8) {
    return NextResponse.json(
      { ok: false, message: "Password must be at least 8 characters." },
      { status: 400 }
    );
  }

  await ensureStore();

  const existing = await findUserByEmail(email);
  if (existing) {
    return NextResponse.json(
      { ok: false, message: "An account with this email already exists." },
      { status: 409 }
    );
  }

  const user = await createUser({
    name: fullName,
    email,
    phone: mobile,
    password,
    role: "vendor",
  });

  const vendor = await createVendor({
    userId: user.id,
    storeName,
    ownerName: fullName,
    email,
    phone: mobile,
    shopAddress: address,
    category: "",
    description: storeDescription,
    nidNumber: nid,
  });

  const publicUser = toPublicUser({ ...user, vendorId: vendor.id });
  await createSession(publicUser);

  return NextResponse.json({
    ok: true,
    message: "Seller application received.",
    vendorId: vendor.id,
    status: vendor.status.toLowerCase(),
    user: publicUser,
  });
}
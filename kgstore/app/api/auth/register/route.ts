import { NextResponse } from "next/server";
import {
  createUser,
  ensureStore,
  findUserByEmail,
  toPublicUser,
} from "@/lib/server/store";
import { createSession } from "@/lib/server/auth";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const mobile = typeof body?.mobile === "string" ? body.mobile.trim() : "";
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (!name || !mobile || !email || !password) {
    return NextResponse.json(
      { ok: false, message: "All fields are required." },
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
    name,
    email,
    phone: mobile,
    password,
    role: "customer",
  });

  const publicUser = toPublicUser(user);
  await createSession(publicUser);

  return NextResponse.json({
    ok: true,
    message: "Account created.",
    user: publicUser,
  });
}
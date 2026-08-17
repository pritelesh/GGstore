import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import {
  ensureStore,
  findUserByEmail,
  listAllUsers,
  toPublicUser,
} from "@/lib/server/store";
import { createSession } from "@/lib/server/auth";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const identifier = typeof body?.identifier === "string" ? body.identifier.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (!identifier || !password) {
    return NextResponse.json(
      { ok: false, message: "Identifier and password are required." },
      { status: 400 }
    );
  }

  await ensureStore();

  let user = await findUserByEmail(identifier);
  if (!user) {
    user = (await listAllUsers()).find((u) => u.phone === identifier) ?? null;
  }

  if (!user) {
    return NextResponse.json({ ok: false, message: "Invalid email or password." }, { status: 401 });
  }

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    return NextResponse.json({ ok: false, message: "Invalid email or password." }, { status: 401 });
  }

  const publicUser = toPublicUser(user);
  await createSession(publicUser);

  return NextResponse.json({ ok: true, message: "Login accepted.", user: publicUser });
}
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import type { Role, SessionDto, UserDto } from "@/lib/types";

export const SESSION_COOKIE = "kg_session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days
const DEV_SECRET = "kgstore-dev-secret-change-in-production";

function secretKey(): Uint8Array {
  return new TextEncoder().encode(process.env.JWT_SECRET ?? DEV_SECRET);
}

export async function signSessionToken(user: UserDto): Promise<string> {
  return new SignJWT({ user })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(secretKey());
}

export async function verifySessionToken(token: string): Promise<SessionDto | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey());
    const user = payload.user as UserDto | undefined;
    if (!user?.id || typeof payload.exp !== "number") return null;
    return { ...user, exp: payload.exp };
  } catch {
    return null;
  }
}

export async function createSession(user: UserDto) {
  const token = await signSessionToken(user);
  cookies().set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  return token;
}

export function destroySession() {
  cookies().delete(SESSION_COOKIE);
}

export async function getSession(): Promise<SessionDto | null> {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function getSessionRole(): Promise<Role | null> {
  const session = await getSession();
  return session?.role ?? null;
}

export function isAdmin(role: Role | null | undefined): role is "admin" {
  return role === "admin";
}

export function isVendor(role: Role | null | undefined): role is "vendor" {
  return role === "vendor";
}
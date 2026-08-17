import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";
import type { Role, UserDto } from "@/lib/types";

const SESSION_COOKIE = "kg_session";
const DEV_SECRET = "kgstore-dev-secret-change-in-production";

function secretKey(): Uint8Array {
  return new TextEncoder().encode(process.env.JWT_SECRET ?? DEV_SECRET);
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE)?.value;

  let role: Role | null = null;
  if (token) {
    try {
      const { payload } = await jwtVerify(token, secretKey());
      role = (payload.user as UserDto | undefined)?.role ?? null;
    } catch {
      role = null;
    }
  }

  const wantsAdmin = pathname === "/admin" || pathname.startsWith("/admin/");
  const wantsSeller = pathname === "/seller" || pathname.startsWith("/seller/");

  if (wantsAdmin && role !== "admin") {
    const url = request.nextUrl.clone();
    url.pathname = "/auth";
    url.search = "tab=login&next=/admin/dashboard";
    return NextResponse.redirect(url);
  }

  if (wantsSeller && role !== "vendor") {
    const url = request.nextUrl.clone();
    url.pathname = "/auth";
    url.search = "tab=login&next=/seller/dashboard";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/seller/:path*", "/seller/", "/admin/:path*", "/admin/"],
};
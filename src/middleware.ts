import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getTokenFromRequest, COOKIE_NAME } from "@/lib/auth/session";
import { verifyToken } from "@/lib/auth/jwt";

const PUBLIC_PATHS = ["/login", "/api/auth/login"];
const ROLE_PATHS: Record<string, string[]> = {
  ADMIN:    ["/admin"],
  MANAGER:  ["/manager"],
  EMPLOYEE: ["/employee"],
};

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Allow public paths
  if (PUBLIC_PATHS.some((p) => pathname.startsWith(p))) return NextResponse.next();
  if (pathname.startsWith("/_next") || pathname.startsWith("/favicon")) return NextResponse.next();

  const token = getTokenFromRequest(req);
  if (!token) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  try {
    const payload = verifyToken(token);

    // Root redirect based on role
    if (pathname === "/" || pathname === "/dashboard") {
      const dest = payload.role === "ADMIN" ? "/admin/dashboard"
                 : payload.role === "MANAGER" ? "/manager/dashboard"
                 : "/employee/dashboard";
      return NextResponse.redirect(new URL(dest, req.url));
    }

    // Role-based path protection
    for (const [role, paths] of Object.entries(ROLE_PATHS)) {
      if (paths.some((p) => pathname.startsWith(p)) && payload.role !== role && payload.role !== "ADMIN") {
        return NextResponse.redirect(new URL("/unauthorized", req.url));
      }
    }

    return NextResponse.next();
  } catch {
    const response = NextResponse.redirect(new URL("/login", req.url));
    response.cookies.delete(COOKIE_NAME);
    return response;
  }
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
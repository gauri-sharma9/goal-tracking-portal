import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { verifyToken } from "./jwt";
import { prisma } from "@/lib/prisma/client";
import type { SessionUser, JWTPayload } from "@/types";

export const COOKIE_NAME = "gp_session";

export async function setSessionCookie(token: string) {
  const cookieStore = await cookies();

  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export function getTokenFromRequest(req: NextRequest): string | null {
  const cookie = req.cookies.get(COOKIE_NAME)?.value;

  if (cookie) return cookie;

  const auth = req.headers.get("authorization");

  if (auth?.startsWith("Bearer ")) {
    return auth.slice(7);
  }

  return null;
}

export async function getSession(
  req?: NextRequest
): Promise<SessionUser | null> {
  try {
    let token: string | null = null;

    if (req) {
      token = getTokenFromRequest(req);
    } else {
      const cookieStore = await cookies();
      token = cookieStore.get(COOKIE_NAME)?.value ?? null;
    }

    if (!token) return null;

    const payload: JWTPayload = verifyToken(token);

    const user = await prisma.user.findFirst({
      where: {
        id: payload.userId,
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        employeeId: true,
        designation: true,
        managerId: true,
        departmentId: true,
      },
    });

    return user as SessionUser | null;
  } catch {
    return null;
  }
}

export async function requireSession(
  req?: NextRequest
): Promise<SessionUser> {
  const session = await getSession(req);

  if (!session) {
    throw new Error("UNAUTHORIZED");
  }

  return session;
}
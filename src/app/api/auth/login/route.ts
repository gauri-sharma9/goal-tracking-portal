import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma/client";
import { signToken } from "@/lib/auth/jwt";
import { setSessionCookie } from "@/lib/auth/session";
import { ok, badRequest, unauthorized } from "@/lib/utils/response";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) return badRequest("Email and password required");

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim(), isActive: true },
      include: { department: { select: { id: true, name: true } } },
    });

    if (!user) return unauthorized("Invalid email or password");

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) return unauthorized("Invalid email or password");

    await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });

    const token = signToken({ userId: user.id, role: user.role });
    setSessionCookie(token);

    const { passwordHash: _, ...safe } = user;
    return ok({ user: safe, token }, `Welcome back, ${user.name.split(" ")[0]}!`);
  } catch (err) {
    console.error("[LOGIN]", err);
    return badRequest("Login failed");
  }
}
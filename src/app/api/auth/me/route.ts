import { NextRequest } from "next/server";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma/client";
import { ok, unauthorized } from "@/lib/utils/response";

export async function GET(req: NextRequest) {
  const session = await getSession(req);
  if (!session) return unauthorized();

  const user = await prisma.user.findUnique({
    where: { id: session.id },
    select: {
      id: true, name: true, email: true, role: true,
      employeeId: true, designation: true, avatarUrl: true,
      managerId: true, lastLoginAt: true, createdAt: true,
      department: { select: { id: true, name: true } },
      manager: { select: { id: true, name: true, email: true } },
    },
  });

  return ok(user);
}
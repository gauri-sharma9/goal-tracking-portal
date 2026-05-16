import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma/client";
import { getSession } from "@/lib/auth/session";
import { unauthorized, forbidden } from "@/lib/utils/response";
import { CURRENT_YEAR } from "@/lib/constants";

export async function GET(req: NextRequest) {
  const session = await getSession(req);
  if (!session) return unauthorized();
  if (!["ADMIN", "MANAGER"].includes(session.role)) return forbidden();

  const year = parseInt(new URL(req.url).searchParams.get("year") ?? String(CURRENT_YEAR));

  const goals = await prisma.goal.findMany({
    where: { goalSheet: { year } },
    include: {
      goalSheet: {
        include: {
          employee: { include: { department: true } },
          manager: { select: { name: true } },
        },
      },
      thrustArea: true,
      achievements: { include: { cycle: true } },
    },
    orderBy: [{ goalSheet: { employee: { name: "asc" } } }, { displayOrder: "asc" }],
  });

  const rows = goals.flatMap((g) => {
    if (g.achievements.length === 0) {
      return [[
        g.goalSheet.employee.employeeId ?? "",
        g.goalSheet.employee.name,
        g.goalSheet.employee.department?.name ?? "",
        g.goalSheet.manager?.name ?? "",
        g.thrustArea?.name ?? "",
        g.title,
        g.uom,
        g.targetValue ?? "",
        g.weightage,
        "", "", "", "No achievement logged", "",
      ]];
    }
    return g.achievements.map((a) => [
      g.goalSheet.employee.employeeId ?? "",
      g.goalSheet.employee.name,
      g.goalSheet.employee.department?.name ?? "",
      g.goalSheet.manager?.name ?? "",
      g.thrustArea?.name ?? "",
      g.title, g.uom,
      g.targetValue ?? "",
      g.weightage,
      a.actualValue ?? "",
      a.status,
      a.score !== null ? (a.score * 100).toFixed(2) + "%" : "",
      a.cycle.phase,
      a.updatedAt.toISOString().split("T")[0],
    ]);
  });

  const headers = ["Employee ID","Employee","Department","Manager","Thrust Area","Goal","UoM","Target","Weightage (%)","Actual","Status","Score","Quarter","Last Updated"];

  const csv = [
    headers.join(","),
    ...rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")),
  ].join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="goals-export-${year}.csv"`,
    },
  });
}
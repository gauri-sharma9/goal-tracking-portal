import { prisma } from "@/lib/prisma/client";
import type { Role } from "@prisma/client";

interface AuditParams {
  entityType: string;
  entityId: string;
  action: string;
  fieldName?: string;
  oldValue?: string | number | boolean | null;
  newValue?: string | number | boolean | null;
  changedById: string;
  changedByRole: Role;
  goalId?: string;
  ipAddress?: string;
}

export async function logAudit(params: AuditParams): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        entityType: params.entityType,
        entityId: params.entityId,
        action: params.action,
        fieldName: params.fieldName ?? null,
        oldValue: params.oldValue != null ? String(params.oldValue) : null,
        newValue: params.newValue != null ? String(params.newValue) : null,
        changedById: params.changedById,
        changedByRole: params.changedByRole,
        goalId: params.goalId ?? null,
        ipAddress: params.ipAddress ?? null,
      },
    });
  } catch (err) {
    // Never let audit failures crash the main flow
    console.error("[AuditLog] Failed:", err);
  }
}